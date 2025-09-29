import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface BackgroundJob {
  id: string;
  job_type: string;
  payload: any;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'retrying';
  priority: number;
  max_retries: number;
  retry_count: number;
  scheduled_at: string;
  started_at?: string;
  completed_at?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export const useBackgroundJobs = () => {
  const [jobs, setJobs] = useState<BackgroundJob[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchJobs = async (filters?: {
    status?: string;
    job_type?: string;
    limit?: number;
  }) => {
    setLoading(true);
    try {
      let query = supabase
        .from('background_jobs')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.job_type) {
        query = query.eq('job_type', filters.job_type);
      }
      if (filters?.limit) {
        query = query.limit(filters.limit);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setJobs((data as BackgroundJob[]) || []);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch background jobs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const enqueueJob = async (
    jobType: string, 
    payload: any = {}, 
    priority: number = 5,
    scheduledAt?: Date
  ) => {
    try {
      const { data, error } = await supabase.rpc('enqueue_job', {
        p_job_type: jobType,
        p_payload: payload,
        p_priority: priority,
        p_scheduled_at: scheduledAt?.toISOString() || new Date().toISOString()
      });

      if (error) throw error;

      toast({
        title: "Job Enqueued",
        description: `Background job "${jobType}" has been scheduled`,
      });

      // Refresh jobs list
      fetchJobs();
      return data;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to enqueue job",
        variant: "destructive",
      });
      throw error;
    }
  };

  const cancelJob = async (jobId: string) => {
    try {
      const { error } = await supabase.rpc('update_job_status', {
        p_job_id: jobId,
        p_status: 'failed',
        p_error_message: 'Cancelled by user'
      });

      if (error) throw error;

      toast({
        title: "Job Cancelled",
        description: "Background job has been cancelled",
      });

      fetchJobs();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to cancel job",
        variant: "destructive",
      });
    }
  };

  const retryJob = async (jobId: string) => {
    try {
      const { error } = await supabase
        .from('background_jobs')
        .update({ 
          status: 'pending',
          scheduled_at: new Date().toISOString(),
          error_message: null
        })
        .eq('id', jobId);

      if (error) throw error;

      toast({
        title: "Job Retried",
        description: "Background job has been scheduled for retry",
      });

      fetchJobs();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to retry job",
        variant: "destructive",
      });
    }
  };

  const processJobs = async () => {
    try {
      const result = await callFunction('job-processor', 'POST');
      
      toast({
        title: "Jobs Processed",
        description: `${result.message}`,
      });

      fetchJobs();
      return result;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process jobs",
        variant: "destructive",
      });
    }
  };

  // Helper functions for common job types
  const scheduleTaskReminder = async (taskId: string, userEmail: string, reminderDate: Date) => {
    return enqueueJob('send_task_reminder', { task_id: taskId, user_email: userEmail }, 7, reminderDate);
  };

  const scheduleReportGeneration = async (reportId: string, reportType: string) => {
    return enqueueJob('generate_report', { report_id: reportId, report_type: reportType }, 5);
  };

  const scheduleNotification = async (userId: string, title: string, message: string, type: string = 'info') => {
    return enqueueJob('send_notification', { user_id: userId, title, message, type }, 8);
  };

  const scheduleDataCleanup = async (tableName: string, olderThanDays: number) => {
    return enqueueJob('cleanup_old_data', { table_name: tableName, older_than_days: olderThanDays }, 1);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return {
    jobs,
    loading,
    fetchJobs,
    enqueueJob,
    cancelJob,
    retryJob,
    processJobs,
    // Helper functions
    scheduleTaskReminder,
    scheduleReportGeneration,
    scheduleNotification,
    scheduleDataCleanup,
  };
};