import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    const { clear_existing = false } = await req.json().catch(() => ({}));

    console.log('Starting demo data seeding...');

    // Clear existing demo data if requested
    if (clear_existing) {
      console.log('Clearing existing demo data...');
      await clearDemoData(supabase);
    }

    // Create demo users and get their IDs
    const demoUsers = await createDemoUsers(supabase);
    console.log(`Created ${demoUsers.length} demo users`);

    // Create demo profiles for users
    await createDemoProfiles(supabase, demoUsers);
    console.log('Created demo user profiles');

    // Assign roles to demo users
    await assignDemoRoles(supabase, demoUsers);
    console.log('Assigned roles to demo users');

    // Create demo tasks
    const demoTasks = await createDemoTasks(supabase, demoUsers);
    console.log(`Created ${demoTasks.length} demo tasks`);

    // Create demo evidence
    const demoEvidence = await createDemoEvidence(supabase, demoUsers, demoTasks);
    console.log(`Created ${demoEvidence.length} demo evidence items`);

    // Create demo reports
    const demoReports = await createDemoReports(supabase, demoUsers);
    console.log(`Created ${demoReports.length} demo reports`);

    // Create demo risk assessments
    const demoAssessments = await createDemoRiskAssessments(supabase, demoUsers);
    console.log(`Created ${demoAssessments.length} demo risk assessments`);

    // Create demo audit logs
    await createDemoAuditLogs(supabase, demoUsers);
    console.log('Created demo audit log entries');

    const summary = {
      success: true,
      created: {
        users: demoUsers.length,
        tasks: demoTasks.length,
        evidence: demoEvidence.length,
        reports: demoReports.length,
        assessments: demoAssessments.length
      },
      demo_users: demoUsers.map(user => ({
        id: user.id,
        email: user.email,
        role: user.role
      }))
    };

    return new Response(JSON.stringify(summary), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });

  } catch (error) {
    console.error('Demo seeding error:', error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
};

async function clearDemoData(supabase: any) {
  // Delete in reverse dependency order
  await supabase.from('audit_logs').delete().ilike('user_email', '%demo%');
  await supabase.from('evidence').delete().eq('title', 'Demo Evidence');
  await supabase.from('risk_assessments').delete().ilike('title', '%Demo%');  
  await supabase.from('reports').delete().ilike('title', '%Demo%');
  await supabase.from('tasks').delete().ilike('title', '%Demo%');
  await supabase.from('user_roles').delete().in('user_id', 
    (await supabase.from('profiles').select('user_id').ilike('full_name', '%Demo%')).data?.map((p: any) => p.user_id) || []
  );
  await supabase.from('profiles').delete().ilike('full_name', '%Demo%');
}

async function createDemoUsers(supabase: any) {
  const demoUsers = [
    {
      email: 'admin@protexa-demo.com',
      password: 'DemoAdmin123!',
      role: 'admin',
      full_name: 'Demo Administrator',
      organization: 'Protexa Demo Clinic'
    },
    {
      email: 'compliance@protexa-demo.com', 
      password: 'DemoCompliance123!',
      role: 'compliance_officer',
      full_name: 'Demo Compliance Officer',
      organization: 'Protexa Demo Clinic'
    },
    {
      email: 'auditor@protexa-demo.com',
      password: 'DemoAuditor123!', 
      role: 'auditor',
      full_name: 'Demo Auditor',
      organization: 'External Audit Firm'
    },
    {
      email: 'dentist@protexa-demo.com',
      password: 'DemoDentist123!',
      role: 'user',
      full_name: 'Dr. Demo Dentist',
      organization: 'Protexa Demo Clinic'
    },
    {
      email: 'hygienist@protexa-demo.com',
      password: 'DemoHygienist123!',
      role: 'user', 
      full_name: 'Demo Dental Hygienist',
      organization: 'Protexa Demo Clinic'
    }
  ];

  const createdUsers = [];
  
  for (const user of demoUsers) {
    try {
      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          full_name: user.full_name,
          organization_name: user.organization
        }
      });
      
      if (error) {
        console.error(`Error creating user ${user.email}:`, error);
        continue;
      }
      
      createdUsers.push({
        ...user,
        id: data.user.id
      });
    } catch (error) {
      console.error(`Failed to create user ${user.email}:`, error);
    }
  }
  
  return createdUsers;
}

async function createDemoProfiles(supabase: any, users: any[]) {
  const profiles = users.map(user => ({
    user_id: user.id,
    full_name: user.full_name,
    organization_name: user.organization,
    phone: '+1-555-0' + Math.floor(Math.random() * 900 + 100)
  }));

  const { error } = await supabase.from('profiles').insert(profiles);
  if (error) throw error;
}

async function assignDemoRoles(supabase: any, users: any[]) {
  const roleAssignments = users.map(user => ({
    user_id: user.id,
    role: user.role
  }));

  const { error } = await supabase.from('user_roles').insert(roleAssignments);
  if (error) throw error;
}

async function createDemoTasks(supabase: any, users: any[]) {
  const adminUser = users.find(u => u.role === 'admin');
  const complianceUser = users.find(u => u.role === 'compliance_officer');
  const regularUsers = users.filter(u => u.role === 'user');

  const baseTasks = [
    {
      title: 'Demo: HIPAA Risk Assessment Review',
      description: 'Annual review of HIPAA compliance policies and procedures. Ensure all staff training is up to date.',
      status: 'completed',
      priority: 'high',
      created_by: complianceUser?.id,
      assigned_to: adminUser?.id,
      due_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      completed_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: Equipment Sterilization Log Update',
      description: 'Update and review autoclave sterilization logs for the past month. Ensure compliance with infection control standards.',
      status: 'in_progress',
      priority: 'high',
      created_by: adminUser?.id,
      assigned_to: regularUsers[0]?.id,
      due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: Patient Data Backup Verification',
      description: 'Verify that patient data backups are working correctly and test restore procedures.',
      status: 'pending',
      priority: 'medium',
      created_by: complianceUser?.id,
      assigned_to: adminUser?.id,
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: Staff Training Documentation', 
      description: 'Complete annual compliance training and submit certificates for all clinical staff.',
      status: 'overdue',
      priority: 'high',
      created_by: complianceUser?.id,
      assigned_to: regularUsers[1]?.id,
      due_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: Waste Disposal Audit',
      description: 'Conduct quarterly medical waste disposal audit and update disposal logs.',
      status: 'pending',
      priority: 'medium',
      created_by: adminUser?.id,
      assigned_to: regularUsers[0]?.id,
      due_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: Emergency Procedure Review',
      description: 'Review and update emergency response procedures. Schedule fire drill.',
      status: 'in_progress',
      priority: 'low',
      created_by: adminUser?.id,
      assigned_to: complianceUser?.id,
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const { data, error } = await supabase.from('tasks').insert(baseTasks).select();
  if (error) throw error;
  return data || [];
}

async function createDemoEvidence(supabase: any, users: any[], tasks: any[]) {
  const evidenceItems = [
    {
      title: 'Demo: HIPAA Training Certificates',
      description: 'Completed training certificates for all staff members',
      category: 'training',
      tags: ['hipaa', 'training', 'certificates'],
      file_name: 'hipaa_training_certificates_2024.pdf',
      file_type: 'application/pdf',
      file_size: 2048576,
      uploaded_by: users.find(u => u.role === 'compliance_officer')?.id,
      task_id: tasks[0]?.id
    },
    {
      title: 'Demo: Sterilization Equipment Logs',
      description: 'Monthly autoclave sterilization and maintenance logs',
      category: 'equipment',
      tags: ['sterilization', 'autoclave', 'maintenance'],
      file_name: 'sterilization_logs_march_2024.pdf',
      file_type: 'application/pdf', 
      file_size: 1536000,
      uploaded_by: users.find(u => u.role === 'user')?.id,
      task_id: tasks[1]?.id
    },
    {
      title: 'Demo: Data Backup Test Results',
      description: 'Results from quarterly data backup and restore testing',
      category: 'data_security',
      tags: ['backup', 'testing', 'data_recovery'],
      file_name: 'backup_test_results_q1_2024.xlsx',
      file_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      file_size: 845312,
      uploaded_by: users.find(u => u.role === 'admin')?.id,
      task_id: tasks[2]?.id
    },
    {
      title: 'Demo: Waste Disposal Receipts',
      description: 'Medical waste disposal receipts and manifests',
      category: 'waste_management',
      tags: ['waste_disposal', 'receipts', 'environmental'],
      file_name: 'waste_disposal_receipts_q1_2024.pdf',
      file_type: 'application/pdf',
      file_size: 967680,
      uploaded_by: users.find(u => u.role === 'user')?.id,
      task_id: tasks[4]?.id
    }
  ];

  const { data, error } = await supabase.from('evidence').insert(evidenceItems).select();
  if (error) throw error;
  return data || [];
}

async function createDemoReports(supabase: any, users: any[]) {
  const complianceUser = users.find(u => u.role === 'compliance_officer');
  
  const reports = [
    {
      title: 'Demo: Q1 2024 Compliance Summary Report',
      report_type: 'compliance_summary',
      status: 'generated',
      content: {
        period: 'Q1 2024',
        summary: 'Overall compliance score: 94%. Areas of strength include staff training and equipment maintenance.',
        recommendations: [
          'Improve patient data backup procedures',
          'Update emergency response protocols',
          'Schedule additional HIPAA refresher training'
        ],
        metrics: {
          tasks_completed: 24,
          tasks_overdue: 2,
          compliance_score: 94,
          risk_level: 'Low'
        }
      },
      generated_by: complianceUser?.id,
      generated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: HIPAA Risk Assessment Report',
      report_type: 'risk_assessment',
      status: 'draft',
      content: {
        assessment_date: new Date().toISOString(),
        overall_risk: 'Medium',
        identified_risks: [
          'Outdated encryption on backup systems',
          'Incomplete staff training records',
          'Physical security gaps in records storage'
        ],
        mitigation_plans: [
          'Upgrade backup encryption by Q2 2024',
          'Complete missing training documentation',
          'Install additional security cameras'
        ]
      },
      generated_by: complianceUser?.id
    },
    {
      title: 'Demo: Equipment Compliance Audit Report',
      report_type: 'equipment_audit',
      status: 'generated',
      content: {
        audit_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        equipment_checked: 15,
        compliance_rate: 87,
        non_compliant_items: [
          'Autoclave #2 - overdue calibration',
          'X-ray machine - missing radiation safety check'
        ],
        recommendations: 'Schedule immediate calibration and safety checks for flagged equipment'
      },
      generated_by: users.find(u => u.role === 'admin')?.id,
      generated_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const { data, error } = await supabase.from('reports').insert(reports).select();
  if (error) throw error;
  return data || [];
}

async function createDemoRiskAssessments(supabase: any, users: any[]) {
  const complianceUser = users.find(u => u.role === 'compliance_officer');
  
  const assessments = [
    {
      title: 'Demo: Annual HIPAA Risk Assessment 2024',
      assessment_type: 'hipaa',
      status: 'completed',
      risk_level: 'Medium',
      risk_score: 6,
      questions: [
        {
          id: 1,
          question: 'Are all workstations equipped with automatic screen locks?',
          category: 'access_control'
        },
        {
          id: 2,
          question: 'Is patient data encrypted both in transit and at rest?',
          category: 'data_security'
        },
        {
          id: 3,
          question: 'Are regular risk assessments conducted and documented?',
          category: 'risk_management'
        }
      ],
      answers: [
        { question_id: 1, answer: 'yes', notes: 'All workstations lock after 10 minutes of inactivity' },
        { question_id: 2, answer: 'partial', notes: 'Data at rest encrypted, reviewing transit encryption' },
        { question_id: 3, answer: 'yes', notes: 'Annual assessments conducted with quarterly reviews' }
      ],
      conducted_by: complianceUser?.id,
      completed_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demo: Equipment Safety Risk Assessment',
      assessment_type: 'equipment_safety',
      status: 'in_progress',
      risk_level: 'Low',
      risk_score: 3,
      questions: [
        {
          id: 1,
          question: 'Are all sterilization equipment logs up to date?',
          category: 'sterilization'
        },
        {
          id: 2,
          question: 'Have all X-ray machines passed recent safety inspections?',
          category: 'radiation_safety'
        }
      ],
      answers: [
        { question_id: 1, answer: 'yes', notes: 'All autoclave logs current and compliant' }
      ],
      conducted_by: users.find(u => u.role === 'admin')?.id
    }
  ];

  const { data, error } = await supabase.from('risk_assessments').insert(assessments).select();
  if (error) throw error;
  return data || [];
}

async function createDemoAuditLogs(supabase: any, users: any[]) {
  const logEntries = [
    {
      action: 'task_completed',
      resource_type: 'task',
      user_id: users.find(u => u.role === 'admin')?.id,
      user_email: users.find(u => u.role === 'admin')?.email,
      details: { task_title: 'HIPAA Risk Assessment Review' }
    },
    {
      action: 'evidence_uploaded',
      resource_type: 'evidence',
      user_id: users.find(u => u.role === 'compliance_officer')?.id,
      user_email: users.find(u => u.role === 'compliance_officer')?.email,
      details: { file_name: 'hipaa_training_certificates_2024.pdf' }
    },
    {
      action: 'report_generated',
      resource_type: 'report',
      user_id: users.find(u => u.role === 'compliance_officer')?.id,
      user_email: users.find(u => u.role === 'compliance_officer')?.email,
      details: { report_type: 'compliance_summary' }
    },
    {
      action: 'user_login',
      resource_type: 'auth',
      user_id: users.find(u => u.role === 'user')?.id,
      user_email: users.find(u => u.role === 'user')?.email,
      details: { login_method: 'email' }
    }
  ];

  const { error } = await supabase.from('audit_logs').insert(logEntries);
  if (error) throw error;
}

serve(handler);