-- Create table for individual question responses
CREATE TABLE IF NOT EXISTS public.risk_assessment_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id UUID NOT NULL,
  question_id UUID NOT NULL,
  response TEXT NOT NULL CHECK (response IN ('yes', 'partial', 'no')),
  notes TEXT,
  evidence_file_name TEXT,
  user_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.risk_assessment_responses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own responses" 
ON public.risk_assessment_responses 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own responses" 
ON public.risk_assessment_responses 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own responses" 
ON public.risk_assessment_responses 
FOR UPDATE 
USING (user_id = auth.uid());

CREATE POLICY "Admins can manage all responses" 
ON public.risk_assessment_responses 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Compliance officers can manage all responses" 
ON public.risk_assessment_responses 
FOR ALL 
USING (has_role(auth.uid(), 'compliance_officer'::app_role));

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_risk_assessment_responses_updated_at
BEFORE UPDATE ON public.risk_assessment_responses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for performance
CREATE INDEX idx_risk_assessment_responses_assessment_id ON public.risk_assessment_responses(assessment_id);
CREATE INDEX idx_risk_assessment_responses_user_id ON public.risk_assessment_responses(user_id);