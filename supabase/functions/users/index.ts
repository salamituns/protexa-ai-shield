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
    return validator.createErrorResponse(error.message, 401, corsHeaders);
  }

  try {
    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const targetUserId = pathSegments[pathSegments.length - 1];

    // Check user permissions
    const isAdmin = validator.hasRole(context, 'admin');

    switch (method) {
      case 'GET':
        if (targetUserId && targetUserId !== 'users') {
          if (!validator.validateUUID(targetUserId)) {
            return validator.createErrorResponse('Invalid user ID format', 400, corsHeaders);
          }

          // Users can only view their own profile unless they're admin
          if (!isAdmin && targetUserId !== context.user.id) {
            await validator.logAuditEvent(context, 'user_access_denied', 'user', targetUserId, { reason: 'insufficient_permissions' }, false, 'Access denied');
            return validator.createErrorResponse('Access denied', 403, corsHeaders);
          }

          // Get single user profile with role
          const { data: profile, error: profileError } = await validator.supabase
            .from('profiles')
            .select(`
              *,
              user_roles (role)
            `)
            .eq('user_id', targetUserId)
            .single();

          if (profileError) {
            await validator.logAuditEvent(context, 'user_read_failed', 'user', targetUserId, { error: profileError.message }, false, profileError.message);
            return validator.createErrorResponse(profileError.message, 404, corsHeaders);
          }

          await validator.logAuditEvent(context, 'user_read', 'user', targetUserId);
          return new Response(JSON.stringify(profile), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          // Get all users (admin only) or current user profile
          if (!isAdmin) {
            // Return only current user's profile
            const { data: profile, error } = await validator.supabase
              .from('profiles')
              .select(`
                *,
                user_roles (role)
              `)
              .eq('user_id', context.user.id)
              .single();

            if (error) {
              await validator.logAuditEvent(context, 'user_profile_read_failed', 'user', context.user.id, { error: error.message }, false, error.message);
              return validator.createErrorResponse(error.message, 500, corsHeaders);
            }

            await validator.logAuditEvent(context, 'user_profile_read', 'user', context.user.id);
            return new Response(JSON.stringify([profile]), {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          // Admin can see all users
          const { data: profiles, error } = await validator.supabase
            .from('profiles')
            .select(`
              *,
              user_roles (role)
            `)
            .order('created_at', { ascending: false });

          if (error) {
            await validator.logAuditEvent(context, 'users_list_failed', 'user', undefined, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 500, corsHeaders);
          }

          await validator.logAuditEvent(context, 'users_listed', 'user', undefined, { count: profiles.length });
          return new Response(JSON.stringify(profiles), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        if (!isAdmin) {
          await validator.logAuditEvent(context, 'user_create_denied', 'user', undefined, { reason: 'admin_required' }, false, 'Admin access required');
          return validator.createErrorResponse('Admin access required', 403, corsHeaders);
        }

        const userData = await req.json();
        
        // Validate required fields
        const validationErrors = validator.validateRequired(userData, ['email', 'full_name']);
        
        if (userData.email && !validator.validateEmail(userData.email)) {
          validationErrors.push({ field: 'email', message: 'Invalid email format' });
        }
        
        validationErrors.push(...validator.validateStringLength(userData, 'full_name', 1, 100));
        
        if (userData.role) {
          const validRoles = ['admin', 'compliance_officer', 'staff', 'auditor'];
          if (!validRoles.includes(userData.role)) {
            validationErrors.push({ field: 'role', message: 'Invalid role' });
          }
        }

        if (validationErrors.length > 0) {
          await validator.logAuditEvent(context, 'user_create_failed', 'user', undefined, { errors: validationErrors }, false, 'Validation failed');
          return validator.createErrorResponse(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
        }

        // Sanitize inputs
        const sanitizedUserData = {
          email: userData.email.toLowerCase().trim(),
          full_name: validator.sanitizeString(userData.full_name),
          organization_name: userData.organization_name ? validator.sanitizeString(userData.organization_name) : null,
          phone: userData.phone ? validator.sanitizeString(userData.phone) : null,
          role: userData.role || 'staff'
        };
        
        // Create user account
        const { data: newUser, error: createError } = await validator.supabase.auth.admin.createUser({
          email: sanitizedUserData.email,
          password: userData.password || Math.random().toString(36).slice(-12),
          email_confirm: true,
          user_metadata: {
            full_name: sanitizedUserData.full_name
          }
        });

        if (createError) {
          await validator.logAuditEvent(context, 'user_create_failed', 'user', undefined, { error: createError.message }, false, createError.message);
          return validator.createErrorResponse(createError.message, 500, corsHeaders);
        }

        // Create profile
        const { data: profile, error: profileError } = await validator.supabase
          .from('profiles')
          .insert([{
            user_id: newUser.user.id,
            full_name: sanitizedUserData.full_name,
            organization_name: sanitizedUserData.organization_name,
            phone: sanitizedUserData.phone
          }])
          .select()
          .single();

        if (profileError) {
          console.error('Profile creation error:', profileError);
        }

        // Assign role
        const { error: roleError } = await validator.supabase
          .from('user_roles')
          .insert([{
            user_id: newUser.user.id,
            role: sanitizedUserData.role
          }]);

        if (roleError) {
          console.error('Role assignment error:', roleError);
        }

        // Log audit event
        await validator.logAuditEvent(context, 'user_created', 'user', newUser.user.id, { 
          email: sanitizedUserData.email,
          role: sanitizedUserData.role,
          full_name: sanitizedUserData.full_name
        });

        return new Response(JSON.stringify({ 
          user: newUser.user,
          profile: profile
        }), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        if (!validator.validateUUID(targetUserId)) {
          return validator.createErrorResponse('Invalid user ID format', 400, corsHeaders);
        }

        const updateData = await req.json();
        
        // Users can update their own profile, admins can update any profile
        if (!isAdmin && targetUserId !== context.user.id) {
          await validator.logAuditEvent(context, 'user_update_denied', 'user', targetUserId, { reason: 'insufficient_permissions' }, false, 'Access denied');
          return validator.createErrorResponse('Access denied', 403, corsHeaders);
        }

        // Validate update data
        const updateValidationErrors = [];
        
        if (updateData.full_name) {
          updateValidationErrors.push(...validator.validateStringLength(updateData, 'full_name', 1, 100));
          updateData.full_name = validator.sanitizeString(updateData.full_name);
        }
        
        if (updateData.organization_name) {
          updateData.organization_name = validator.sanitizeString(updateData.organization_name);
        }
        
        if (updateData.phone) {
          updateData.phone = validator.sanitizeString(updateData.phone);
        }

        if (updateData.role && !isAdmin) {
          updateValidationErrors.push({ field: 'role', message: 'Only admins can update roles' });
        }

        if (updateData.role && isAdmin) {
          const validRoles = ['admin', 'compliance_officer', 'staff', 'auditor'];
          if (!validRoles.includes(updateData.role)) {
            updateValidationErrors.push({ field: 'role', message: 'Invalid role' });
          }
        }

        if (updateValidationErrors.length > 0) {
          await validator.logAuditEvent(context, 'user_update_failed', 'user', targetUserId, { errors: updateValidationErrors }, false, 'Validation failed');
          return validator.createErrorResponse(`Validation failed: ${updateValidationErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
        }

        // Update profile
        const { data: updatedProfile, error: updateError } = await validator.supabase
          .from('profiles')
          .update({
            full_name: updateData.full_name,
            organization_name: updateData.organization_name,
            phone: updateData.phone
          })
          .eq('user_id', targetUserId)
          .select()
          .single();

        if (updateError) {
          await validator.logAuditEvent(context, 'user_update_failed', 'user', targetUserId, { error: updateError.message }, false, updateError.message);
          return validator.createErrorResponse(updateError.message, 500, corsHeaders);
        }

        // Update role (admin only)
        if (isAdmin && updateData.role) {
          await validator.supabase
            .from('user_roles')
            .update({ role: updateData.role })
            .eq('user_id', targetUserId);
        }

        // Log audit event
        await validator.logAuditEvent(context, 'user_updated', 'user', targetUserId, updateData);

        return new Response(JSON.stringify(updatedProfile), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        await validator.logAuditEvent(context, 'invalid_method', 'user', undefined, { method: req.method }, false, 'Method not allowed');
        return validator.createErrorResponse('Method not allowed', 405, corsHeaders);
    }
  } catch (error) {
    console.error('Error in users function:', error);
    if (context) {
      await validator.logAuditEvent(context, 'user_operation_failed', 'user', undefined, { error: error.message }, false, error.message);
    }
    return validator.createErrorResponse(error.message, 500, corsHeaders);
  }
});