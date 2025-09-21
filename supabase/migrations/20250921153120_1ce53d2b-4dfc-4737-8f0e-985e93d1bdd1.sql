-- Create missing profile and role for existing user
INSERT INTO public.profiles (user_id, full_name)
VALUES ('85895c56-bed4-4598-9efc-b71489bb1360', 'Ola tuns')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_roles (user_id, role) 
VALUES ('85895c56-bed4-4598-9efc-b71489bb1360', 'admin')
ON CONFLICT (user_id) DO NOTHING;