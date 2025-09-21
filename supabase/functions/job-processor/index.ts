import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BackgroundJob {
  id: string;
  job_type: string;
  payload: any;
  status: string;
  priority: number;
  retry_count: number;
  max_retries: number;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    console.log('Job processor started');

    // Get pending jobs ordered by priority and scheduled time
    const { data: jobs, error: fetchError } = await supabase
      .from('background_jobs')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_at', new Date().toISOString())
      .order('priority', { ascending: false })
      .order('scheduled_at', { ascending: true })
      .limit(10);

    if (fetchError) {
      console.error('Error fetching jobs:', fetchError);
      throw fetchError;
    }

    if (!jobs || jobs.length === 0) {
      console.log('No pending jobs found');
      return new Response(JSON.stringify({ processed: 0, message: 'No pending jobs' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    console.log(`Processing ${jobs.length} jobs`);
    let processedCount = 0;

    for (const job of jobs) {
      try {
        // Mark job as processing
        await supabase.rpc('update_job_status', {
          p_job_id: job.id,
          p_status: 'processing'
        });

        // Process the job based on type
        await processJob(job, supabase);

        // Mark job as completed
        await supabase.rpc('update_job_status', {
          p_job_id: job.id,
          p_status: 'completed'
        });

        processedCount++;
        console.log(`Job ${job.id} (${job.job_type}) completed successfully`);

      } catch (error) {
        console.error(`Error processing job ${job.id}:`, error);
        
        const shouldRetry = job.retry_count < job.max_retries;
        const newStatus = shouldRetry ? 'retrying' : 'failed';
        
        await supabase.rpc('update_job_status', {
          p_job_id: job.id,
          p_status: newStatus,
          p_error_message: error instanceof Error ? error.message : 'Unknown error'
        });

        // If retrying, reschedule the job
        if (shouldRetry) {
          const retryDelay = Math.min(300000, Math.pow(2, job.retry_count) * 60000); // Exponential backoff, max 5 min
          const retryAt = new Date(Date.now() + retryDelay);
          
          await supabase
            .from('background_jobs')
            .update({ 
              status: 'pending',
              scheduled_at: retryAt.toISOString()
            })
            .eq('id', job.id);
        }
      }
    }

    return new Response(JSON.stringify({ 
      processed: processedCount, 
      total: jobs.length,
      message: `Processed ${processedCount} of ${jobs.length} jobs`
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });

  } catch (error) {
    console.error('Job processor error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
};

async function processJob(job: BackgroundJob, supabase: any) {
  console.log(`Processing job ${job.id} of type ${job.job_type}`);
  
  switch (job.job_type) {
    case 'send_task_reminder':
      await processTaskReminder(job, supabase);
      break;
      
    case 'generate_report':
      await processReportGeneration(job, supabase);
      break;
      
    case 'cleanup_old_data':
      await processDataCleanup(job, supabase);
      break;
      
    case 'send_notification':
      await processSendNotification(job, supabase);
      break;
      
    default:
      throw new Error(`Unknown job type: ${job.job_type}`);
  }
}

async function processTaskReminder(job: BackgroundJob, supabase: any) {
  const { task_id, user_email } = job.payload;
  
  // Get task details
  const { data: task } = await supabase
    .from('tasks')
    .select('title, due_date, description')
    .eq('id', task_id)
    .single();
    
  if (!task) {
    throw new Error(`Task ${task_id} not found`);
  }
  
  console.log(`Would send reminder email to ${user_email} for task: ${task.title}`);
  // TODO: Integrate with email service (Resend) when implemented
}

async function processReportGeneration(job: BackgroundJob, supabase: any) {
  const { report_id, report_type } = job.payload;
  
  console.log(`Generating ${report_type} report ${report_id}`);
  
  // TODO: Implement PDF generation logic
  // For now, just mark the report as generated
  await supabase
    .from('reports')
    .update({ 
      status: 'generated',
      generated_at: new Date().toISOString()
    })
    .eq('id', report_id);
}

async function processDataCleanup(job: BackgroundJob, supabase: any) {
  const { table_name, older_than_days } = job.payload;
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - older_than_days);
  
  console.log(`Cleaning up ${table_name} data older than ${cutoffDate.toISOString()}`);
  
  // Example cleanup for audit logs
  if (table_name === 'audit_logs') {
    const { count } = await supabase
      .from('audit_logs')
      .delete()
      .lt('timestamp', cutoffDate.toISOString());
      
    console.log(`Cleaned up ${count} old audit log entries`);
  }
}

async function processSendNotification(job: BackgroundJob, supabase: any) {
  const { user_id, title, message, type } = job.payload;
  
  console.log(`Sending ${type} notification to user ${user_id}: ${title}`);
  // TODO: Implement notification system (email/in-app)
}

serve(handler);