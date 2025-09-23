-- Create assessment sessions table to track user progress
CREATE TABLE public.risk_assessment_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES public.risk_assessments(id),
    user_id UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
    current_question_index INTEGER DEFAULT 0,
    risk_score INTEGER,
    risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add session_id to responses table
ALTER TABLE public.risk_assessment_responses 
ADD COLUMN session_id UUID REFERENCES public.risk_assessment_sessions(id);

-- Enable RLS on sessions table
ALTER TABLE public.risk_assessment_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for sessions
CREATE POLICY "Users can view their own sessions" 
ON public.risk_assessment_sessions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own sessions" 
ON public.risk_assessment_sessions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions" 
ON public.risk_assessment_sessions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all sessions" 
ON public.risk_assessment_sessions 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Compliance officers can manage all sessions" 
ON public.risk_assessment_sessions 
FOR ALL 
USING (has_role(auth.uid(), 'compliance_officer'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_sessions_updated_at
BEFORE UPDATE ON public.risk_assessment_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();