// @deno-types="https://esm.sh/@supabase/functions-js/src/edge-runtime.d.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: corsHeaders }
      );
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authorization' }),
        { status: 401, headers: corsHeaders }
      );
    }

    const url = new URL(req.url);
    const reportId = url.searchParams.get('id');

    switch (req.method) {
      case 'GET':
        if (reportId) {
          // Get specific report
          const { data: report, error: reportError } = await supabase
            .from('reports')
            .select('*')
            .eq('id', reportId)
            .single();

          if (reportError) {
            return new Response(
              JSON.stringify({ error: reportError.message }),
              { status: 400, headers: corsHeaders }
            );
          }

          return new Response(
            JSON.stringify(report),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
          // Get all reports
          const { data: reports, error: reportsError } = await supabase
            .from('reports')
            .select('*')
            .order('created_at', { ascending: false });

          if (reportsError) {
            return new Response(
              JSON.stringify({ error: reportsError.message }),
              { status: 400, headers: corsHeaders }
            );
          }

          return new Response(
            JSON.stringify(reports),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

      case 'POST':
        const reportData = await req.json();
        
        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'report_created',
          p_resource_type: 'report',
          p_details: { title: reportData.title, report_type: reportData.report_type }
        });

        // Create report
        const { data: newReport, error: createError } = await supabase
          .from('reports')
          .insert({
            title: reportData.title,
            report_type: reportData.report_type,
            content: reportData.content || null,
            status: 'draft',
            generated_by: user.id
          })
          .select()
          .single();

        if (createError) {
          return new Response(
            JSON.stringify({ error: createError.message }),
            { status: 400, headers: corsHeaders }
          );
        }

        return new Response(
          JSON.stringify(newReport),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      case 'PATCH':
        if (!reportId) {
          return new Response(
            JSON.stringify({ error: 'Report ID is required for updates' }),
            { status: 400, headers: corsHeaders }
          );
        }

        const updateData = await req.json();
        
        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'report_updated',
          p_resource_type: 'report',
          p_resource_id: reportId,
          p_details: updateData
        });

        // Update report
        const { data: updatedReport, error: updateError } = await supabase
          .from('reports')
          .update({
            ...updateData,
            updated_at: new Date().toISOString()
          })
          .eq('id', reportId)
          .select()
          .single();

        if (updateError) {
          return new Response(
            JSON.stringify({ error: updateError.message }),
            { status: 400, headers: corsHeaders }
          );
        }

        return new Response(
          JSON.stringify(updatedReport),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: corsHeaders }
        );
    }
  } catch (error) {
    console.error('Error in reports function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: corsHeaders }
    );
  }
});