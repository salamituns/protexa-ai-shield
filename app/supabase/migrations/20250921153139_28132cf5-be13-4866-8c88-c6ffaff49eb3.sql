-- Create missing profile and role for existing user
-- First insert the profile
INSERT INTO public.profiles (user_id, full_name)
SELECT '85895c56-bed4-4598-9efc-b71489bb1360', 'Ola tuns'
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE user_id = '85895c56-bed4-4598-9efc-b71489bb1360'
);

-- Then insert the role
INSERT INTO public.user_roles (user_id, role) 
SELECT '85895c56-bed4-4598-9efc-b71489bb1360', 'admin'::app_role
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles 
  WHERE user_id = '85895c56-bed4-4598-9efc-b71489bb1360'
);