-- Create additional tables for Protexa compliance app

-- Tasks table for compliance tasks
CREATE TABLE public.tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  due_date TIMESTAMP WITH TIME ZONE,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Evidence table for storing compliance evidence
CREATE TABLE public.evidence (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT,
  file_name TEXT,
  file_size BIGINT,
  file_type TEXT,
  tags TEXT[],
  category TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Risk assessments table
CREATE TABLE public.risk_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  assessment_type TEXT NOT NULL DEFAULT 'general',
  questions JSONB,
  answers JSONB,
  risk_score INTEGER,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed', 'approved')),
  conducted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  approved_at TIMESTAMP WITH TIME ZONE
);

-- Audit logs table (immutable)
CREATE TABLE public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT,
  ip_address INET,
  user_agent TEXT,
  details JSONB,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Reports table
CREATE TABLE public.reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('executive_summary', 'audit_report', 'risk_assessment', 'compliance_status')),
  content JSONB,
  file_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'generating', 'completed', 'failed')),
  generated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  generated_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on all tables
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tasks
CREATE POLICY "Admins can manage all tasks" 
ON public.tasks FOR ALL 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can manage all tasks" 
ON public.tasks FOR ALL 
USING (public.has_role(auth.uid(), 'compliance_officer'));

CREATE POLICY "Users can view tasks assigned to them" 
ON public.tasks FOR SELECT 
USING (assigned_to = auth.uid());

CREATE POLICY "Users can update tasks assigned to them" 
ON public.tasks FOR UPDATE 
USING (assigned_to = auth.uid());

-- RLS Policies for evidence
CREATE POLICY "Admins can manage all evidence" 
ON public.evidence FOR ALL 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can manage all evidence" 
ON public.evidence FOR ALL 
USING (public.has_role(auth.uid(), 'compliance_officer'));

CREATE POLICY "Users can view evidence they uploaded" 
ON public.evidence FOR SELECT 
USING (uploaded_by = auth.uid());

CREATE POLICY "Users can upload evidence" 
ON public.evidence FOR INSERT 
WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Auditors can view all evidence" 
ON public.evidence FOR SELECT 
USING (public.has_role(auth.uid(), 'auditor'));

-- RLS Policies for risk assessments
CREATE POLICY "Admins can manage all risk assessments" 
ON public.risk_assessments FOR ALL 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can manage all risk assessments" 
ON public.risk_assessments FOR ALL 
USING (public.has_role(auth.uid(), 'compliance_officer'));

CREATE POLICY "Users can view assessments they conducted" 
ON public.risk_assessments FOR SELECT 
USING (conducted_by = auth.uid());

CREATE POLICY "Auditors can view all risk assessments" 
ON public.risk_assessments FOR SELECT 
USING (public.has_role(auth.uid(), 'auditor'));

-- RLS Policies for audit logs (read-only for most, full access for admins)
CREATE POLICY "Admins can view all audit logs" 
ON public.audit_logs FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can view all audit logs" 
ON public.audit_logs FOR SELECT 
USING (public.has_role(auth.uid(), 'compliance_officer'));

CREATE POLICY "Auditors can view all audit logs" 
ON public.audit_logs FOR SELECT 
USING (public.has_role(auth.uid(), 'auditor'));

-- RLS Policies for reports
CREATE POLICY "Admins can manage all reports" 
ON public.reports FOR ALL 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can manage all reports" 
ON public.reports FOR ALL 
USING (public.has_role(auth.uid(), 'compliance_officer'));

CREATE POLICY "Users can view reports they generated" 
ON public.reports FOR SELECT 
USING (generated_by = auth.uid());

CREATE POLICY "Auditors can view all reports" 
ON public.reports FOR SELECT 
USING (public.has_role(auth.uid(), 'auditor'));

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_evidence_updated_at
  BEFORE UPDATE ON public.evidence
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_risk_assessments_updated_at
  BEFORE UPDATE ON public.risk_assessments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage buckets for evidence files
INSERT INTO storage.buckets (id, name, public) VALUES ('evidence', 'evidence', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('reports', 'reports', false);

-- Storage policies for evidence bucket
CREATE POLICY "Authenticated users can upload evidence" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'evidence' AND auth.role() = 'authenticated');

CREATE POLICY "Users can view evidence they uploaded" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'evidence' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can manage all evidence files" 
ON storage.objects FOR ALL 
USING (bucket_id = 'evidence' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can manage all evidence files" 
ON storage.objects FOR ALL 
USING (bucket_id = 'evidence' AND public.has_role(auth.uid(), 'compliance_officer'));

-- Storage policies for reports bucket
CREATE POLICY "Authenticated users can view reports" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'reports' AND auth.role() = 'authenticated');

CREATE POLICY "Admins can manage report files" 
ON storage.objects FOR ALL 
USING (bucket_id = 'reports' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Compliance officers can manage report files" 
ON storage.objects FOR ALL 
USING (bucket_id = 'reports' AND public.has_role(auth.uid(), 'compliance_officer'));

-- Create audit log function to automatically log important actions
CREATE OR REPLACE FUNCTION public.log_audit_event(
  p_action TEXT,
  p_resource_type TEXT DEFAULT NULL,
  p_resource_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  audit_id UUID;
BEGIN
  INSERT INTO public.audit_logs (
    action,
    resource_type,
    resource_id,
    user_id,
    user_email,
    details
  ) VALUES (
    p_action,
    p_resource_type,
    p_resource_id,
    auth.uid(),
    auth.email(),
    p_details
  ) RETURNING id INTO audit_id;
  
  RETURN audit_id;
END;
$$;