-- Create a function to handle new user signups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create profile for the new user
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  
  -- Assign default role (staff) to the new user
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'staff');
  
  -- Log the user creation
  INSERT INTO public.audit_logs (action, resource_type, resource_id, user_id, user_email, details)
  VALUES (
    'user_created',
    'user',
    NEW.id,
    NEW.id,
    NEW.email,
    jsonb_build_object('role', 'staff')
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger to automatically handle new user signups
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();