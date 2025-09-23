import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { SecurityValidator } from '../_shared/security.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function handleCommentsEndpoint(req: Request, method: string, taskId: string, commentId: string | undefined, context: any, validator: SecurityValidator, corsHeaders: any) {
  console.log('handleCommentsEndpoint called with:', { method, taskId, commentId });
  console.log('TaskId type:', typeof taskId);
  console.log('TaskId length:', taskId?.length);
  console.log('TaskId characters:', taskId?.split('').map(c => c.charCodeAt(0)));
  
  // Validate taskId format
  const isValidUUID = validator.validateUUID(taskId);
  console.log('UUID validation result:', isValidUUID);
  
  // Test with a known valid UUID
  const testUUID = 'df409b3a-398e-4aaa-acb7-8eeead6fe5bf';
  const testResult = validator.validateUUID(testUUID);
  console.log('Test UUID validation:', testResult);
  
  if (!isValidUUID) {
    console.log('Invalid task ID format:', taskId);
    return validator.createErrorResponse('Invalid task ID format', 400, corsHeaders);
  }

  // Verify task exists and user has access
  const { data: task, error: taskError } = await validator.supabase
    .from('tasks')
    .select('id')
    .eq('id', taskId)
    .single();

  if (taskError || !task) {
    await validator.logAuditEvent(context, 'task_comment_access_failed', 'task', taskId, { error: taskError?.message }, false, 'Task not found or access denied');
    return validator.createErrorResponse('Task not found or access denied', 404, corsHeaders);
  }

  switch (method) {
    case 'GET':
      // Get comments for task
      const { data: comments, error: commentsError } = await validator.supabase
        .from('task_comments')
        .select(`
          *,
          user:user_id (
            id,
            email,
            raw_user_meta_data->full_name as full_name
          )
        `)
        .eq('task_id', taskId)
        .order('created_at', { ascending: true });

      if (commentsError) {
        await validator.logAuditEvent(context, 'task_comments_read_failed', 'task', taskId, { error: commentsError.message }, false, commentsError.message);
        return validator.createErrorResponse(commentsError.message, 500, corsHeaders);
      }

      await validator.logAuditEvent(context, 'task_comments_read', 'task', taskId, { count: comments.length });
      return new Response(JSON.stringify(comments), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    case 'POST':
      const commentData = await req.json();
      console.log('Comment data received:', commentData);
      
      // Validate required fields for comments
      const validationErrors = validator.validateRequired(commentData, ['content']);
      validationErrors.push(...validator.validateStringLength(commentData, 'content', 1, 2000));
      
      console.log('Validation errors:', validationErrors);
      
      if (validationErrors.length > 0) {
        await validator.logAuditEvent(context, 'task_comment_create_failed', 'task', taskId, { errors: validationErrors }, false, 'Validation failed');
        return validator.createErrorResponse(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
      }

      // Sanitize content
      const sanitizedContent = validator.sanitizeString(commentData.content);
      
      // Log audit event
      await validator.logAuditEvent(context, 'task_comment_created', 'task', taskId, { content_length: sanitizedContent.length });

      const { data: newComment, error: createError } = await validator.supabase
        .from('task_comments')
        .insert([{
          task_id: taskId,
          user_id: context.user.id,
          content: sanitizedContent
        }])
        .select(`
          *,
          user:user_id (
            id,
            email,
            raw_user_meta_data->full_name as full_name
          )
        `)
        .single();

      if (createError) {
        await validator.logAuditEvent(context, 'task_comment_create_failed', 'task', taskId, { error: createError.message }, false, createError.message);
        return validator.createErrorResponse(createError.message, 500, corsHeaders);
      }

      return new Response(JSON.stringify(newComment), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    case 'PATCH':
      if (!commentId || !validator.validateUUID(commentId)) {
        return validator.createErrorResponse('Invalid comment ID format', 400, corsHeaders);
      }

      const updateData = await req.json();
      
      // Validate and sanitize update data
      if (updateData.content) {
        const contentErrors = validator.validateStringLength(updateData, 'content', 1, 2000);
        if (contentErrors.length > 0) {
          return validator.createErrorResponse(`Validation failed: ${contentErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
        }
        updateData.content = validator.sanitizeString(updateData.content);
      }
      
      // Log audit event
      await validator.logAuditEvent(context, 'task_comment_updated', 'task', taskId, { comment_id: commentId });

      const { data: updatedComment, error: updateError } = await validator.supabase
        .from('task_comments')
        .update(updateData)
        .eq('id', commentId)
        .eq('user_id', context.user.id) // Ensure user can only update their own comments
        .select(`
          *,
          user:user_id (
            id,
            email,
            raw_user_meta_data->full_name as full_name
          )
        `)
        .single();

      if (updateError) {
        await validator.logAuditEvent(context, 'task_comment_update_failed', 'task', taskId, { error: updateError.message, comment_id: commentId }, false, updateError.message);
        return validator.createErrorResponse(updateError.message, 500, corsHeaders);
      }

      if (!updatedComment) {
        return validator.createErrorResponse('Comment not found or access denied', 404, corsHeaders);
      }

      return new Response(JSON.stringify(updatedComment), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    case 'DELETE':
      if (!commentId || !validator.validateUUID(commentId)) {
        return validator.createErrorResponse('Invalid comment ID format', 400, corsHeaders);
      }

      // Log audit event
      await validator.logAuditEvent(context, 'task_comment_deleted', 'task', taskId, { comment_id: commentId });

      const { error: deleteError } = await validator.supabase
        .from('task_comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', context.user.id); // Ensure user can only delete their own comments

      if (deleteError) {
        await validator.logAuditEvent(context, 'task_comment_delete_failed', 'task', taskId, { error: deleteError.message, comment_id: commentId }, false, deleteError.message);
        return validator.createErrorResponse(deleteError.message, 500, corsHeaders);
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    default:
      await validator.logAuditEvent(context, 'invalid_comment_method', 'task', taskId, { method: req.method }, false, 'Method not allowed');
      return validator.createErrorResponse('Method not allowed', 405, corsHeaders);
  }
}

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
    // Authenticate and get security context
    context = await validator.authenticateRequest(req);
  } catch (error) {
    return validator.createErrorResponse(error.message, 401, corsHeaders);
  }

  try {

    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    
    console.log('URL:', req.url);
    console.log('Pathname:', url.pathname);
    console.log('Path segments:', pathSegments);
    console.log('Path segments length:', pathSegments.length);
    console.log('Method:', method);
    console.log('Last segment:', pathSegments[pathSegments.length - 1]);
    console.log('Second to last segment:', pathSegments[pathSegments.length - 2]);
    console.log('Third to last segment:', pathSegments[pathSegments.length - 3]);
    
    // Check if this is a comments endpoint
    // Expected structure: /functions/v1/tasks/{taskId}/comments or /functions/v1/tasks/{taskId}/comments/{commentId}
    // Test with the exact URL from the error
    const testPath = ['functions', 'v1', 'tasks', 'df409b3a-398e-4aaa-acb7-8eeead6fe5bf', 'comments'];
    console.log('Test path segments:', testPath);
    console.log('Test path length:', testPath.length);
    console.log('Test last segment:', testPath[testPath.length - 1]);
    console.log('Test second to last:', testPath[testPath.length - 2]);
    console.log('Test third to last:', testPath[testPath.length - 3]);
    
    const isCommentsEndpoint = pathSegments.length >= 5 && 
                              pathSegments[pathSegments.length - 1] === 'comments' && 
                              pathSegments[pathSegments.length - 2] !== 'tasks' &&
                              pathSegments[pathSegments.length - 3] === 'tasks';
    
    // Fallback check - if the above doesn't work, try a simpler approach
    const isCommentsEndpointFallback = pathSegments.includes('comments') && 
                                      pathSegments.includes('tasks') && 
                                      pathSegments[pathSegments.length - 1] === 'comments';
    
    const finalIsCommentsEndpoint = isCommentsEndpoint || isCommentsEndpointFallback;
    console.log('Fallback check:', isCommentsEndpointFallback);
    console.log('Final comments endpoint:', finalIsCommentsEndpoint);
    
    console.log('Is comments endpoint:', isCommentsEndpoint);
    console.log('Comments endpoint check details:', {
      lengthCheck: pathSegments.length >= 5,
      lastIsComments: pathSegments[pathSegments.length - 1] === 'comments',
      secondLastNotTasks: pathSegments[pathSegments.length - 2] !== 'tasks',
      thirdLastIsTasks: pathSegments[pathSegments.length - 3] === 'tasks'
    });
    
    let taskId, commentId, actualTaskId;
    
    if (finalIsCommentsEndpoint) {
      // For comments endpoints: /functions/v1/tasks/{taskId}/comments or /functions/v1/tasks/{taskId}/comments/{commentId}
      actualTaskId = pathSegments[pathSegments.length - 2];
      commentId = undefined; // For now, we only handle /tasks/{taskId}/comments
      taskId = actualTaskId;
      console.log('Comments endpoint - actualTaskId:', actualTaskId, 'isValidUUID:', validator.validateUUID(actualTaskId));
    } else {
      // For regular task endpoints: /functions/v1/tasks or /functions/v1/tasks/{taskId}
      taskId = pathSegments[pathSegments.length - 1];
      actualTaskId = taskId;
      commentId = undefined;
      console.log('Regular endpoint - taskId:', taskId, 'isValidUUID:', validator.validateUUID(taskId));
    }

    // Handle comments endpoints
    if (finalIsCommentsEndpoint) {
      return await handleCommentsEndpoint(req, method, actualTaskId, commentId, context, validator, corsHeaders);
    }

    switch (method) {
      case 'GET':
        if (taskId && taskId !== 'tasks') {
          // Validate taskId format
          if (!validator.validateUUID(taskId)) {
            return validator.createErrorResponse('Invalid task ID format', 400, corsHeaders);
          }

          // Get single task
          const { data: task, error } = await validator.supabase
            .from('tasks')
            .select('*')
            .eq('id', taskId)
            .single();

          if (error) {
            await validator.logAuditEvent(context, 'task_read_failed', 'task', taskId, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 404, corsHeaders);
          }

          await validator.logAuditEvent(context, 'task_read', 'task', taskId);
          return new Response(JSON.stringify(task), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          // Get all tasks (filtered by RLS)
          const { data: tasks, error } = await validator.supabase
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) {
            await validator.logAuditEvent(context, 'tasks_list_failed', 'task', undefined, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 500, corsHeaders);
          }

          await validator.logAuditEvent(context, 'tasks_listed', 'task', undefined, { count: tasks.length });
          return new Response(JSON.stringify(tasks), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        const taskData = await req.json();
        
        // Validate required fields
        const validationErrors = validator.validateRequired(taskData, ['title']);
        validationErrors.push(...validator.validateStringLength(taskData, 'title', 1, 255));
        
        if (taskData.description) {
          validationErrors.push(...validator.validateStringLength(taskData, 'description', 0, 2000));
        }
        
        if (validationErrors.length > 0) {
          await validator.logAuditEvent(context, 'task_create_failed', 'task', undefined, { errors: validationErrors }, false, 'Validation failed');
          return validator.createErrorResponse(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
        }

        // Sanitize inputs
        const sanitizedData = {
          ...taskData,
          title: validator.sanitizeString(taskData.title),
          description: taskData.description ? validator.sanitizeString(taskData.description) : null
        };
        
        // Log audit event
        await validator.logAuditEvent(context, 'task_created', 'task', undefined, { title: sanitizedData.title });

        const { data: newTask, error: createError } = await validator.supabase
          .from('tasks')
          .insert([{
            ...sanitizedData,
            created_by: context.user.id
          }])
          .select()
          .single();

        if (createError) {
          await validator.logAuditEvent(context, 'task_create_failed', 'task', undefined, { error: createError.message }, false, createError.message);
          return validator.createErrorResponse(createError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify(newTask), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        if (!validator.validateUUID(taskId)) {
          return validator.createErrorResponse('Invalid task ID format', 400, corsHeaders);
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
        
        // Log audit event
        await validator.logAuditEvent(context, 'task_updated', 'task', taskId, updateData);

        const { data: updatedTask, error: updateError } = await validator.supabase
          .from('tasks')
          .update(updateData)
          .eq('id', taskId)
          .select()
          .single();

        if (updateError) {
          await validator.logAuditEvent(context, 'task_update_failed', 'task', taskId, { error: updateError.message }, false, updateError.message);
          return validator.createErrorResponse(updateError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify(updatedTask), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'DELETE':
        if (!validator.validateUUID(taskId)) {
          return validator.createErrorResponse('Invalid task ID format', 400, corsHeaders);
        }

        // Log audit event
        await validator.logAuditEvent(context, 'task_deleted', 'task', taskId);

        const { error: deleteError } = await validator.supabase
          .from('tasks')
          .delete()
          .eq('id', taskId);

        if (deleteError) {
          await validator.logAuditEvent(context, 'task_delete_failed', 'task', taskId, { error: deleteError.message }, false, deleteError.message);
          return validator.createErrorResponse(deleteError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        await validator.logAuditEvent(context, 'invalid_method', 'task', undefined, { method: req.method }, false, 'Method not allowed');
        return validator.createErrorResponse('Method not allowed', 405, corsHeaders);
    }
  } catch (error) {
    console.error('Error in tasks function:', error);
    if (context) {
      await validator.logAuditEvent(context, 'task_operation_failed', 'task', undefined, { error: error.message }, false, error.message);
    }
    return validator.createErrorResponse(error.message, 500, corsHeaders);
  }
});