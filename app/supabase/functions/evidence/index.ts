import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { SecurityValidator } from '../_shared/security.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const validator = new SecurityValidator(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  let context;
  try {
    context = await validator.authenticateRequest(req);
  } catch (error) {
    return validator.createErrorResponse((error as Error).message, 401, corsHeaders);
  }

  try {
    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const evidenceId = pathSegments[pathSegments.length - 1];

    switch (method) {
      case 'GET':
        if (evidenceId && evidenceId !== 'evidence') {
          if (!validator.validateUUID(evidenceId)) {
            return validator.createErrorResponse('Invalid evidence ID format', 400, corsHeaders);
          }

          const { data: evidence, error } = await validator.supabase
            .from('evidence')
            .select('*')
            .eq('id', evidenceId)
            .single();

          if (error) {
            await validator.logAuditEvent(context, 'evidence_read_failed', 'evidence', evidenceId, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 404, corsHeaders);
          }

          await validator.logAuditEvent(context, 'evidence_read', 'evidence', evidenceId);
          return new Response(JSON.stringify(evidence), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          // Support filtering by task_id, category, or tags
          let query = validator.supabase
            .from('evidence')
            .select('*')
            .order('created_at', { ascending: false });

          const taskId = url.searchParams.get('task_id');
          const category = url.searchParams.get('category');
          const tag = url.searchParams.get('tag');

          // Validate task_id if provided
          if (taskId && !validator.validateUUID(taskId)) {
            return validator.createErrorResponse('Invalid task ID format', 400, corsHeaders);
          }

          if (taskId) {
            query = query.eq('task_id', taskId);
          }
          
          if (category) {
            query = query.eq('category', validator.sanitizeString(category));
          }

          if (tag) {
            query = query.contains('tags', [validator.sanitizeString(tag)]);
          }

          const { data: evidence, error } = await query;

          if (error) {
            await validator.logAuditEvent(context, 'evidence_list_failed', 'evidence', undefined, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 500, corsHeaders);
          }

          await validator.logAuditEvent(context, 'evidence_listed', 'evidence', undefined, { count: evidence.length, filters: { taskId, category, tag } });
          return new Response(JSON.stringify(evidence), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        const evidenceData = await req.json();
        
        // Validate required fields
        const validationErrors = validator.validateRequired(evidenceData, ['title']);
        validationErrors.push(...validator.validateStringLength(evidenceData, 'title', 1, 255));
        
        if (evidenceData.description) {
          validationErrors.push(...validator.validateStringLength(evidenceData, 'description', 0, 2000));
        }
        
        if (validationErrors.length > 0) {
          await validator.logAuditEvent(context, 'evidence_upload_failed', 'evidence', undefined, { errors: validationErrors }, false, 'Validation failed');
          return validator.createErrorResponse(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
        }

        // Sanitize inputs
        const sanitizedData = {
          ...evidenceData,
          title: validator.sanitizeString(evidenceData.title),
          description: evidenceData.description ? validator.sanitizeString(evidenceData.description) : null,
          category: evidenceData.category ? validator.sanitizeString(evidenceData.category) : null
        };

        // Auto-generate tags based on title and description
        const autoTags: string[] = [];
        const content = `${sanitizedData.title} ${sanitizedData.description || ''}`.toLowerCase();
        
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

        // Sanitize user-provided tags and merge with auto-generated tags
        const userTags = (evidenceData.tags || []).map((tag: string) => validator.sanitizeString(tag));
        const finalTags = [...new Set([...userTags, ...autoTags])];

        // Log audit event
        await validator.logAuditEvent(context, 'evidence_uploaded', 'evidence', undefined, { 
          title: sanitizedData.title,
          category: sanitizedData.category,
          tags: finalTags,
          file_type: evidenceData.file_type
        });

        const { data: newEvidence, error: createError } = await validator.supabase
          .from('evidence')
          .insert([{
            ...sanitizedData,
            uploaded_by: context.user.id,
            tags: finalTags
          }])
          .select()
          .single();

        if (createError) {
          await validator.logAuditEvent(context, 'evidence_upload_failed', 'evidence', undefined, { error: createError.message }, false, createError.message);
          return validator.createErrorResponse(createError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify(newEvidence), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        if (!validator.validateUUID(evidenceId)) {
          return validator.createErrorResponse('Invalid evidence ID format', 400, corsHeaders);
        }

        const updateData = await req.json();
        
        // Validate and sanitize update data
        if (updateData.title) {
          const titleErrors = validator.validateStringLength(updateData, 'title', 1, 255);
          if (titleErrors.length > 0) {
            return validator.createErrorResponse(`Validation failed: ${titleErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
          }
          updateData.title = validator.sanitizeString(updateData.title);
        }
        
        if (updateData.description) {
          updateData.description = validator.sanitizeString(updateData.description);
        }

        if (updateData.category) {
          updateData.category = validator.sanitizeString(updateData.category);
        }

        // Sanitize tags if provided
        if (updateData.tags && Array.isArray(updateData.tags)) {
          updateData.tags = updateData.tags.map((tag: string) => validator.sanitizeString(tag));
        }
        
        // Log audit event
        await validator.logAuditEvent(context, 'evidence_updated', 'evidence', evidenceId, updateData);

        const { data: updatedEvidence, error: updateError } = await validator.supabase
          .from('evidence')
          .update(updateData)
          .eq('id', evidenceId)
          .select()
          .single();

        if (updateError) {
          await validator.logAuditEvent(context, 'evidence_update_failed', 'evidence', evidenceId, { error: updateError.message }, false, updateError.message);
          return validator.createErrorResponse(updateError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify(updatedEvidence), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'DELETE':
        if (!validator.validateUUID(evidenceId)) {
          return validator.createErrorResponse('Invalid evidence ID format', 400, corsHeaders);
        }

        // Log audit event
        await validator.logAuditEvent(context, 'evidence_deleted', 'evidence', evidenceId);

        const { error: deleteError } = await validator.supabase
          .from('evidence')
          .delete()
          .eq('id', evidenceId);

        if (deleteError) {
          await validator.logAuditEvent(context, 'evidence_delete_failed', 'evidence', evidenceId, { error: deleteError.message }, false, deleteError.message);
          return validator.createErrorResponse(deleteError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        await validator.logAuditEvent(context, 'invalid_method', 'evidence', undefined, { method: req.method }, false, 'Method not allowed');
        return validator.createErrorResponse('Method not allowed', 405, corsHeaders);
    }
  } catch (error) {
    console.error('Error in evidence function:', error);
    if (context) {
      await validator.logAuditEvent(context, 'evidence_operation_failed', 'evidence', undefined, { error: (error as Error).message }, false, (error as Error).message);
    }
    return validator.createErrorResponse((error as Error).message, 500, corsHeaders);
  }
});