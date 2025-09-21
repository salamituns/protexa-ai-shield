-- Enable required extensions for background jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create jobs table for queue management
CREATE TABLE public.background_jobs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_type text NOT NULL,
  payload jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'retrying')),
  priority integer NOT NULL DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
  max_retries integer NOT NULL DEFAULT 3,
  retry_count integer NOT NULL DEFAULT 0,
  scheduled_at timestamp with time zone NOT NULL DEFAULT now(),
  started_at timestamp with time zone,
  completed_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on background_jobs
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;

-- Only admins and compliance officers can manage background jobs
CREATE POLICY "Admins can manage all background jobs" 
ON public.background_jobs 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Compliance officers can manage all background jobs" 
ON public.background_jobs 
FOR ALL 
USING (has_role(auth.uid(), 'compliance_officer'::app_role));

-- Add indexes for job processing
CREATE INDEX idx_background_jobs_status_priority ON public.background_jobs(status, priority DESC, scheduled_at);
CREATE INDEX idx_background_jobs_job_type ON public.background_jobs(job_type);
CREATE INDEX idx_background_jobs_scheduled_at ON public.background_jobs(scheduled_at);

-- Add trigger for updated_at
CREATE TRIGGER update_background_jobs_updated_at
BEFORE UPDATE ON public.background_jobs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to enqueue a background job
CREATE OR REPLACE FUNCTION public.enqueue_job(
  p_job_type text,
  p_payload jsonb DEFAULT '{}'::jsonb,
  p_priority integer DEFAULT 5,
  p_scheduled_at timestamp with time zone DEFAULT now()
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  job_id uuid;
BEGIN
  INSERT INTO public.background_jobs (
    job_type,
    payload,
    priority,
    scheduled_at
  ) VALUES (
    p_job_type,
    p_payload,
    p_priority,
    p_scheduled_at
  ) RETURNING id INTO job_id;
  
  -- Log the job creation
  PERFORM log_audit_event('job_enqueued', 'background_job', job_id, jsonb_build_object('job_type', p_job_type));
  
  RETURN job_id;
END;
$$;

-- Function to update job status
CREATE OR REPLACE FUNCTION public.update_job_status(
  p_job_id uuid,
  p_status text,
  p_error_message text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.background_jobs 
  SET 
    status = p_status,
    error_message = p_error_message,
    started_at = CASE WHEN p_status = 'processing' AND started_at IS NULL THEN now() ELSE started_at END,
    completed_at = CASE WHEN p_status IN ('completed', 'failed') THEN now() ELSE completed_at END,
    retry_count = CASE WHEN p_status = 'retrying' THEN retry_count + 1 ELSE retry_count END
  WHERE id = p_job_id;
  
  -- Log the status change
  PERFORM log_audit_event('job_status_changed', 'background_job', p_job_id, 
    jsonb_build_object('status', p_status, 'error_message', p_error_message));
END;
$$;