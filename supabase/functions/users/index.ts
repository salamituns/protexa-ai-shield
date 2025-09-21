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

    // Check if user has admin role for most operations
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    const isAdmin = userRole?.role === 'admin';

    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const targetUserId = pathSegments[pathSegments.length - 1];

    switch (method) {
      case 'GET':
        if (targetUserId && targetUserId !== 'users') {
          // Get single user profile with role
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select(`
              *,
              user_roles (role)
            `)
            .eq('user_id', targetUserId)
            .single();

          if (profileError) {
            return new Response(JSON.stringify({ error: profileError.message }), {
              status: 404,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          return new Response(JSON.stringify(profile), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          // Get all users (admin only) or current user profile
          if (!isAdmin) {
            // Return only current user's profile
            const { data: profile, error } = await supabase
              .from('profiles')
              .select(`
                *,
                user_roles (role)
              `)
              .eq('user_id', user.id)
              .single();

            if (error) {
              return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              });
            }

            return new Response(JSON.stringify([profile]), {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          // Admin can see all users
          const { data: profiles, error } = await supabase
            .from('profiles')
            .select(`
              *,
              user_roles (role)
            `)
            .order('created_at', { ascending: false });

          if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
              status: 500,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          return new Response(JSON.stringify(profiles), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        if (!isAdmin) {
          return new Response(JSON.stringify({ error: 'Admin access required' }), {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const userData = await req.json();
        
        // Create user account
        const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
          email: userData.email,
          password: userData.password || Math.random().toString(36).slice(-12),
          email_confirm: true,
          user_metadata: {
            full_name: userData.full_name
          }
        });

        if (createError) {
          return new Response(JSON.stringify({ error: createError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Create profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .insert([{
            user_id: newUser.user.id,
            full_name: userData.full_name,
            organization_name: userData.organization_name,
            phone: userData.phone
          }])
          .select()
          .single();

        if (profileError) {
          console.error('Profile creation error:', profileError);
        }

        // Assign role
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert([{
            user_id: newUser.user.id,
            role: userData.role || 'staff'
          }]);

        if (roleError) {
          console.error('Role assignment error:', roleError);
        }

        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'user_created',
          p_resource_type: 'user',
          p_resource_id: newUser.user.id,
          p_details: { 
            email: userData.email,
            role: userData.role || 'staff',
            full_name: userData.full_name
          }
        });

        return new Response(JSON.stringify({ 
          user: newUser.user,
          profile: profile
        }), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        const updateData = await req.json();
        
        // Users can update their own profile, admins can update any profile
        if (!isAdmin && targetUserId !== user.id) {
          return new Response(JSON.stringify({ error: 'Access denied' }), {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Update profile
        const { data: updatedProfile, error: updateError } = await supabase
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
          return new Response(JSON.stringify({ error: updateError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Update role (admin only)
        if (isAdmin && updateData.role) {
          await supabase
            .from('user_roles')
            .update({ role: updateData.role })
            .eq('user_id', targetUserId);
        }

        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'user_updated',
          p_resource_type: 'user',
          p_resource_id: targetUserId,
          p_details: updateData
        });

        return new Response(JSON.stringify(updatedProfile), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
  } catch (error) {
    console.error('Error in users function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});