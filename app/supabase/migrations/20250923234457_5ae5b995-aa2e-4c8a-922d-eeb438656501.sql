-- Fix the audit logging function to handle IP address casting
CREATE OR REPLACE FUNCTION public.log_audit_event_enhanced(
  p_action text, 
  p_resource_type text DEFAULT NULL::text, 
  p_resource_id uuid DEFAULT NULL::uuid, 
  p_user_id uuid DEFAULT NULL::uuid, 
  p_user_email text DEFAULT NULL::text, 
  p_ip_address text DEFAULT NULL::text, 
  p_user_agent text DEFAULT NULL::text, 
  p_details jsonb DEFAULT NULL::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  audit_id UUID;
  ip_inet inet;
BEGIN
  -- Safely cast IP address to inet, set to NULL if invalid
  BEGIN
    ip_inet := p_ip_address::inet;
  EXCEPTION WHEN OTHERS THEN
    ip_inet := NULL;
  END;

  INSERT INTO public.audit_logs (
    action,
    resource_type,
    resource_id,
    user_id,
    user_email,
    ip_address,
    user_agent,
    details
  ) VALUES (
    p_action,
    p_resource_type,
    p_resource_id,
    COALESCE(p_user_id, auth.uid()),
    COALESCE(p_user_email, auth.email()),
    ip_inet,
    p_user_agent,
    p_details
  ) RETURNING id INTO audit_id;
  
  RETURN audit_id;
END;
$function$