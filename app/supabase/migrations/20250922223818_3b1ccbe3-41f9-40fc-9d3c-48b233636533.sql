-- Create RPC functions to bypass RLS for user management

-- Function to get all user profiles (admin only)
CREATE OR REPLACE FUNCTION public.get_all_user_profiles()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  full_name text,
  organization_name text,
  phone text,
  created_at timestamptz,
  updated_at timestamptz,
  user_roles jsonb
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.user_id,
    p.full_name,
    p.organization_name,
    p.phone,
    p.created_at,
    p.updated_at,
    json_build_array(json_build_object('role', ur.role))::jsonb as user_roles
  FROM profiles p
  LEFT JOIN user_roles ur ON p.user_id = ur.user_id
  ORDER BY p.created_at DESC;
END;
$$;

-- Function to get a specific user profile by ID
CREATE OR REPLACE FUNCTION public.get_user_profile_by_id(target_user_id uuid)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  full_name text,
  organization_name text,
  phone text,
  created_at timestamptz,
  updated_at timestamptz,
  user_roles jsonb
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.user_id,
    p.full_name,
    p.organization_name,
    p.phone,
    p.created_at,
    p.updated_at,
    json_build_array(json_build_object('role', ur.role))::jsonb as user_roles
  FROM profiles p
  LEFT JOIN user_roles ur ON p.user_id = ur.user_id
  WHERE p.user_id = target_user_id;
END;
$$;