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

    // Check user role for access to audit logs
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    const allowedRoles = ['admin', 'compliance_officer', 'auditor'];
    if (!userRole || !allowedRoles.includes(userRole.role)) {
      return new Response(JSON.stringify({ error: 'Insufficient permissions' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const method = req.method;

    switch (method) {
      case 'GET':
        // Support filtering by action, resource_type, user_id, date range
        // Join with users table to get user names
        let query = supabase
          .from('audit_logs')
          .select(`
            *,
            users:user_id (
              id,
              email,
              raw_user_meta_data
            )
          `)
          .order('timestamp', { ascending: false });

        const action = url.searchParams.get('action');
        const resourceType = url.searchParams.get('resource_type');
        const targetUserId = url.searchParams.get('user_id');
        const startDate = url.searchParams.get('start_date');
        const endDate = url.searchParams.get('end_date');
        const limit = url.searchParams.get('limit');

        if (action) {
          query = query.eq('action', action);
        }
        
        if (resourceType) {
          query = query.eq('resource_type', resourceType);
        }

        if (targetUserId) {
          query = query.eq('user_id', targetUserId);
        }

        if (startDate) {
          query = query.gte('timestamp', startDate);
        }

        if (endDate) {
          query = query.lte('timestamp', endDate);
        }

        if (limit) {
          query = query.limit(parseInt(limit));
        } else {
          query = query.limit(100); // Default limit
        }

        const { data: logs, error } = await query;

        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify(logs), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'POST':
        // Manual audit log creation (admin only)
        if (userRole.role !== 'admin') {
          return new Response(JSON.stringify({ error: 'Admin access required' }), {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const logData = await req.json();
        
        const { data: newLog, error: createError } = await supabase
          .from('audit_logs')
          .insert([{
            action: logData.action,
            resource_type: logData.resource_type,
            resource_id: logData.resource_id,
            user_id: logData.user_id || user.id,
            user_email: logData.user_email || user.email,
            ip_address: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
            user_agent: req.headers.get('user-agent'),
            details: logData.details
          }])
          .select()
          .single();

        if (createError) {
          return new Response(JSON.stringify({ error: createError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify(newLog), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
  } catch (error) {
    console.error('Error in audit-logs function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});