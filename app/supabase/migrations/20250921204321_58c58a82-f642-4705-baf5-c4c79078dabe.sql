-- Add performance indexes for commonly filtered columns

-- Index for tasks filtered by due date (most common in task management)
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);

-- Index for tasks filtered by status (for dashboard filtering)
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);

-- Index for tasks filtered by assigned user (for user-specific views)
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to);

-- Index for audit logs filtered by timestamp (for audit log retrieval)
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs(timestamp DESC);

-- Index for audit logs filtered by action (for specific action tracking)
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- Index for evidence filtered by upload date (for chronological views)
CREATE INDEX IF NOT EXISTS idx_evidence_created_at ON public.evidence(created_at DESC);

-- Index for evidence filtered by uploader (for user-specific evidence)
CREATE INDEX IF NOT EXISTS idx_evidence_uploaded_by ON public.evidence(uploaded_by);

-- Index for evidence filtered by task (for task-specific evidence)
CREATE INDEX IF NOT EXISTS idx_evidence_task_id ON public.evidence(task_id);

-- Index for evidence filtered by category (for categorized views)
CREATE INDEX IF NOT EXISTS idx_evidence_category ON public.evidence(category);

-- Index for reports filtered by creation date (for report listing)
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);

-- Index for reports filtered by status (for status-based filtering)
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);

-- Index for risk assessments filtered by creation date
CREATE INDEX IF NOT EXISTS idx_risk_assessments_created_at ON public.risk_assessments(created_at DESC);

-- Index for risk assessments filtered by status
CREATE INDEX IF NOT EXISTS idx_risk_assessments_status ON public.risk_assessments(status);