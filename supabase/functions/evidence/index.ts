import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const evidenceId = pathSegments[pathSegments.length - 1];

    switch (method) {
      case 'GET':
        if (evidenceId && evidenceId !== 'evidence') {
          const { data: evidence, error } = await supabase
            .from('evidence')
            .select('*')
            .eq('id', evidenceId)
            .single();

          if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
              status: 404,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          return new Response(JSON.stringify(evidence), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          // Support filtering by task_id, category, or tags
          let query = supabase
            .from('evidence')
            .select('*')
            .order('created_at', { ascending: false });

          const taskId = url.searchParams.get('task_id');
          const category = url.searchParams.get('category');
          const tag = url.searchParams.get('tag');

          if (taskId) {
            query = query.eq('task_id', taskId);
          }
          
          if (category) {
            query = query.eq('category', category);
          }

          if (tag) {
            query = query.contains('tags', [tag]);
          }

          const { data: evidence, error } = await query;

          if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
              status: 500,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          return new Response(JSON.stringify(evidence), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        const evidenceData = await req.json();
        
        // Auto-generate tags based on title and description
        const autoTags = [];
        const content = `${evidenceData.title} ${evidenceData.description || ''}`.toLowerCase();
        
        // Common compliance-related tags
        const tagKeywords = {
          'hipaa': ['hipaa', 'phi', 'protected health', 'medical'],
          'security': ['security', 'encryption', 'firewall', 'access control'],
          'policy': ['policy', 'procedure', 'guideline', 'standard'],
          'training': ['training', 'education', 'awareness', 'course'],
          'audit': ['audit', 'review', 'assessment', 'evaluation'],
          'incident': ['incident', 'breach', 'violation', 'event'],
          'backup': ['backup', 'disaster recovery', 'continuity'],
          'risk': ['risk', 'threat', 'vulnerability', 'mitigation']
        };

        Object.entries(tagKeywords).forEach(([tag, keywords]) => {
          if (keywords.some(keyword => content.includes(keyword))) {
            autoTags.push(tag);
          }
        });

        // Merge auto-generated tags with user-provided tags
        const finalTags = [...new Set([...(evidenceData.tags || []), ...autoTags])];

        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'evidence_uploaded',
          p_resource_type: 'evidence',
          p_details: { 
            title: evidenceData.title,
            category: evidenceData.category,
            tags: finalTags,
            file_type: evidenceData.file_type
          }
        });

        const { data: newEvidence, error: createError } = await supabase
          .from('evidence')
          .insert([{
            ...evidenceData,
            uploaded_by: user.id,
            tags: finalTags
          }])
          .select()
          .single();

        if (createError) {
          return new Response(JSON.stringify({ error: createError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify(newEvidence), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        const updateData = await req.json();
        
        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'evidence_updated',
          p_resource_type: 'evidence',
          p_resource_id: evidenceId,
          p_details: updateData
        });

        const { data: updatedEvidence, error: updateError } = await supabase
          .from('evidence')
          .update(updateData)
          .eq('id', evidenceId)
          .select()
          .single();

        if (updateError) {
          return new Response(JSON.stringify({ error: updateError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify(updatedEvidence), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'DELETE':
        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'evidence_deleted',
          p_resource_type: 'evidence',
          p_resource_id: evidenceId
        });

        const { error: deleteError } = await supabase
          .from('evidence')
          .delete()
          .eq('id', evidenceId);

        if (deleteError) {
          return new Response(JSON.stringify({ error: deleteError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
  } catch (error) {
    console.error('Error in evidence function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});