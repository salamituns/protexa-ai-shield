import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { SecurityValidator } from '../_shared/security.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

interface AIRequest {
  type: 'document_classification' | 'document_summary' | 'gap_analysis' | 'executive_summary' | 'dashboard_snapshot' | 'task_generation' | 'report_generation' | 'smart_suggestion' | 'anomaly_detection' | 'trend_analysis';
  data: any;
}

// Document classification and tagging with HIPAA section mapping
async function classifyDocument(content: string, filename: string): Promise<{
  category: string;
  tags: string[];
  summary: string;
  hipaaSections: Array<{
    section: string;
    confidence: number;
    relevance: string;
    requirements: string[];
  }>;
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HIPAA compliance expert. Analyze documents and classify them into categories with relevant tags and map them to specific HIPAA sections.

          Categories: Policy, Procedure, Training, BAA (Business Associate Agreement), Risk Assessment, Audit Log, Technical Safeguard, Administrative Safeguard, Physical Safeguard, Incident Response, Other
          
          HIPAA Sections to consider:
          Administrative Safeguards:
          - §164.308(a)(1) - Assigned Security Responsibility
          - §164.308(a)(2) - Workforce Security
          - §164.308(a)(3) - Information Access Management
          - §164.308(a)(4) - Security Awareness and Training
          - §164.308(a)(5) - Security Incident Procedures
          - §164.308(a)(6) - Contingency Plan
          - §164.308(a)(7) - Evaluation
          - §164.308(a)(8) - Business Associate Contracts
          
          Physical Safeguards:
          - §164.310(a)(1) - Facility Access Controls
          - §164.310(a)(2) - Workstation Use
          - §164.310(a)(2)(i) - Workstation Security
          - §164.310(b) - Device and Media Controls
          - §164.310(c) - Disposal
          - §164.310(d) - Media Reuse
          
          Technical Safeguards:
          - §164.312(a)(1) - Access Control
          - §164.312(a)(2)(i) - Unique User Identification
          - §164.312(a)(2)(ii) - Emergency Access Procedure
          - §164.312(a)(2)(iii) - Automatic Logoff
          - §164.312(a)(2)(iv) - Encryption and Decryption
          - §164.312(b) - Audit Controls
          - §164.312(c)(1) - Integrity
          - §164.312(c)(2) - Person or Entity Authentication
          - §164.312(d) - Transmission Security
          - §164.312(e)(1) - Transmission Security
          - §164.312(e)(2)(i) - Integrity Controls
          - §164.312(e)(2)(ii) - Encryption
          
          Return JSON format:
          {
            "category": "category_name",
            "tags": ["tag1", "tag2", "tag3"],
            "summary": "2-3 sentence summary of key compliance points",
            "hipaaSections": [
              {
                "section": "§164.308(a)(1) - Assigned Security Responsibility",
                "confidence": 0.85,
                "relevance": "High - Document establishes security officer responsibilities",
                "requirements": ["Designated security officer", "Written policies", "Regular reviews"]
              }
            ]
          }`
        },
        {
          role: 'user',
          content: `Filename: ${filename}\n\nContent: ${content.slice(0, 4000)}...`
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    return {
      category: 'Other',
      tags: ['document'],
      summary: 'Document uploaded for compliance review.',
      hipaaSections: []
    };
  }
}

// Gap analysis for risk assessments
async function analyzeGaps(answers: Record<string, any>, questions: any[]): Promise<{
  gaps: Array<{
    question_id: string;
    severity: 'High' | 'Medium' | 'Low';
    description: string;
    recommendation: string;
  }>;
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HIPAA compliance auditor. Analyze risk assessment responses to identify gaps and provide recommendations.
          
          For responses that are "No" or "Partial", identify compliance gaps.
          
          Return JSON format:
          {
            "gaps": [
              {
                "question_id": "uuid",
                "severity": "High|Medium|Low",
                "description": "Brief gap description",
                "recommendation": "Specific actionable recommendation"
              }
            ]
          }`
        },
        {
          role: 'user',
          content: `Assessment Answers: ${JSON.stringify(answers)}\n\nQuestions: ${JSON.stringify(questions.slice(0, 10))}`
        }
      ],
      temperature: 0.2,
      max_tokens: 1000
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    return { gaps: [] };
  }
}

// Executive summary generation
async function generateExecutiveSummary(assessmentData: any, evidenceCount: number, taskStats: any): Promise<{
  summary: string;
  keyRisks: string[];
  topActions: string[];
  sources: string[];
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a compliance executive generating concise reports for healthcare leadership.
          
          Return JSON format:
          {
            "summary": "2-3 paragraph executive summary",
            "keyRisks": ["risk 1", "risk 2", "risk 3"],
            "topActions": ["action 1", "action 2", "action 3"],
            "sources": ["source 1", "source 2"]
          }`
        },
        {
          role: 'user',
          content: `Assessment Data: ${JSON.stringify(assessmentData)}\nEvidence Files: ${evidenceCount}\nTask Statistics: ${JSON.stringify(taskStats)}`
        }
      ],
      temperature: 0.4,
      max_tokens: 800
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    return {
      summary: 'Compliance assessment completed. Review detailed findings for specific recommendations.',
      keyRisks: ['Data security review needed', 'Policy updates required'],
      topActions: ['Schedule security training', 'Update incident response plan'],
      sources: ['Risk Assessment Results', 'Evidence Repository']
    };
  }
}

// Dashboard snapshot
async function generateDashboardSnapshot(recentData: any): Promise<{
  snapshot: string;
  priorities: string[];
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Generate a one-line executive snapshot and top 3 priorities for HIPAA compliance dashboard.
          
          Return JSON format:
          {
            "snapshot": "One sentence summary of current compliance status",
            "priorities": ["priority 1", "priority 2", "priority 3"]
          }`
        },
        {
          role: 'user',
          content: `Recent Activity: ${JSON.stringify(recentData)}`
        }
      ],
      temperature: 0.3,
      max_tokens: 200
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    return {
      snapshot: 'Compliance monitoring active with ongoing risk assessments and evidence collection.',
      priorities: ['Complete pending assessments', 'Review high-risk findings', 'Update security documentation']
    };
  }
}

// Task generation from gaps
async function generateTasksFromGaps(gaps: any[]): Promise<{
  tasks: Array<{
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    estimated_hours: number;
  }>;
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Convert compliance gaps into actionable tasks.
          
          Return JSON format:
          {
            "tasks": [
              {
                "title": "Clear task title",
                "description": "Detailed task description with steps",
                "priority": "high|medium|low",
                "estimated_hours": number
              }
            ]
          }`
        },
        {
          role: 'user',
          content: `Gaps to address: ${JSON.stringify(gaps)}`
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    return { tasks: [] };
  }
}

// Report generation
async function generateReport(reportType: string, reportData: any, assessmentData: any, evidenceData: any[]): Promise<{
  title: string;
  summary: string;
  sections: Array<{
    title: string;
    content: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  recommendations: string[];
  sources: string[];
  metadata: {
    generatedAt: string;
    reportType: string;
    dataPoints: number;
  };
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HIPAA compliance expert generating comprehensive reports for healthcare organizations.
          
          Based on the report type and provided data, generate a professional, detailed report with:
          - Executive summary
          - Relevant sections based on data availability
          - Actionable recommendations
          - Source citations
          
          Report types:
          - risk_assessment: Focus on risk analysis, scoring, and mitigation strategies
          - executive_summary: High-level overview for leadership
          - audit_report: Detailed documentation for audit readiness
          - compliance_status: Current status and gap analysis
          
          Return JSON format:
          {
            "title": "Report Title",
            "summary": "Executive summary paragraph",
            "sections": [
              {
                "title": "Section Title",
                "content": "Detailed section content",
                "priority": "high|medium|low"
              }
            ],
            "recommendations": ["recommendation 1", "recommendation 2"],
            "sources": ["source 1", "source 2"],
            "metadata": {
              "generatedAt": "ISO timestamp",
              "reportType": "report_type",
              "dataPoints": number
            }
          }`
        },
        {
          role: 'user',
          content: `Generate a ${reportType} report with the following data:
          
          Report Configuration: ${JSON.stringify(reportData)}
          Assessment Data: ${JSON.stringify(assessmentData)}
          Evidence Data: ${JSON.stringify(evidenceData.slice(0, 10))}
          
          Create a comprehensive, professional report suitable for healthcare compliance teams.`
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    }),
  });

  const result = await response.json();
  try {
    const generated = JSON.parse(result.choices[0].message.content);
    return {
      ...generated,
      metadata: {
        ...generated.metadata,
        generatedAt: new Date().toISOString(),
        dataPoints: evidenceData.length
      }
    };
  } catch {
    return {
      title: `${reportType.replace('_', ' ').toUpperCase()} Report`,
      summary: 'Compliance report generated based on available data. Review detailed findings for specific recommendations.',
      sections: [
        {
          title: 'Executive Summary',
          content: 'This report provides an overview of the current compliance status based on available assessment and evidence data.',
          priority: 'high'
        },
        {
          title: 'Key Findings',
          content: 'Analysis of the provided data reveals areas of strength and opportunities for improvement in HIPAA compliance.',
          priority: 'high'
        }
      ],
      recommendations: [
        'Review and update policies regularly',
        'Conduct regular staff training',
        'Implement continuous monitoring'
      ],
      sources: ['Risk Assessment Data', 'Evidence Repository'],
      metadata: {
        generatedAt: new Date().toISOString(),
        reportType,
        dataPoints: evidenceData.length
      }
    };
  }
}

// Smart answer suggestion for questions
async function generateSmartSuggestion(question: string, questionId: string, pastAnswers: Record<string, any>, evidence: any[]): Promise<{
  suggestedAnswer: 'yes' | 'partial' | 'no';
  confidence: number;
  rationale: string;
  evidenceMatch: string[];
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HIPAA compliance expert providing answer suggestions for risk assessment questions.
          
          Based on the question, past answers, and available evidence, suggest the most likely answer (yes/partial/no) with confidence and rationale.
          
          Consider:
          - Question context and HIPAA requirements
          - Past assessment patterns
          - Available evidence relevance
          - Compliance best practices
          
          Return JSON format:
          {
            "suggestedAnswer": "yes|partial|no",
            "confidence": 0.0-1.0,
            "rationale": "Brief explanation of why this answer is suggested",
            "evidenceMatch": ["evidence1", "evidence2"]
          }`
        },
        {
          role: 'user',
          content: `Question: ${question}
          
          Past Answers: ${JSON.stringify(pastAnswers)}
          
          Available Evidence: ${JSON.stringify(evidence.slice(0, 5))}
          
          Suggest the most appropriate answer with confidence level and rationale.`
        }
      ],
      temperature: 0.3,
      max_tokens: 300
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    return {
      suggestedAnswer: 'partial',
      confidence: 0.5,
      rationale: 'Unable to determine optimal answer. Please review question carefully.',
      evidenceMatch: evidence.slice(0, 3).map(e => e.title || e.file_name || 'Unknown')
    };
  }
}

// Anomaly detection for unusual activities
async function detectAnomalies(activityData: any): Promise<{
  summary: {
    totalAnomalies: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
  };
  anomalies: Array<{
    type: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    confidence: number;
    detectedAt: string;
    recommendations: string[];
    affectedUsers: string[];
    dataPoints?: any;
  }>;
  baseline: {
    avgUploadsPerDay: number;
    avgAssessmentScore: number;
    avgTaskCompletionRate: number;
    avgAccessPerDay: number;
  };
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HIPAA compliance monitoring expert. Analyze activity data to detect anomalies and unusual patterns.
          
          Look for:
          - Unusual upload spikes or drops
          - Assessment score anomalies
          - Task completion bottlenecks
          - Access pattern irregularities
          - Compliance risk indicators
          
          Return JSON format:
          {
            "summary": {
              "totalAnomalies": number,
              "criticalCount": number,
              "highCount": number,
              "mediumCount": number,
              "lowCount": number
            },
            "anomalies": [
              {
                "type": "upload_spike|assessment_drop|task_bottleneck|access_anomaly|compliance_risk",
                "severity": "critical|high|medium|low",
                "description": "Brief description of the anomaly",
                "confidence": 0.0-1.0,
                "detectedAt": "ISO timestamp",
                "recommendations": ["action1", "action2"],
                "affectedUsers": ["user1", "user2"],
                "dataPoints": {}
              }
            ],
            "baseline": {
              "avgUploadsPerDay": number,
              "avgAssessmentScore": number,
              "avgTaskCompletionRate": number,
              "avgAccessPerDay": number
            }
          }`
        },
        {
          role: 'user',
          content: `Analyze this activity data for anomalies:
          
          ${JSON.stringify(activityData, null, 2)}
          
          Detect unusual patterns and provide detailed analysis.`
        }
      ],
      temperature: 0.2,
      max_tokens: 1000
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    // Fallback response
    return {
      summary: {
        totalAnomalies: 0,
        criticalCount: 0,
        highCount: 0,
        mediumCount: 0,
        lowCount: 0
      },
      anomalies: [],
      baseline: {
        avgUploadsPerDay: 5,
        avgAssessmentScore: 75,
        avgTaskCompletionRate: 0.8,
        avgAccessPerDay: 15
      }
    };
  }
}

// Trend analysis for compliance patterns
async function analyzeTrends(historicalData: any): Promise<{
  trends: Array<{
    type: 'improvement' | 'decline' | 'stability' | 'volatility';
    category: string;
    description: string;
    confidence: number;
    slope: number;
    recommendation: string;
    dataPoints: any[];
  }>;
  insights: Array<{
    title: string;
    description: string;
    impact: 'positive' | 'negative' | 'neutral';
    priority: 'high' | 'medium' | 'low';
  }>;
  predictions: Array<{
    metric: string;
    currentValue: number;
    predictedValue: number;
    confidence: number;
    timeframe: string;
  }>;
}> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HIPAA compliance analytics expert. Analyze historical data to identify trends, insights, and predictions.
          
          Analyze:
          - Assessment score trends over time
          - Task completion patterns
          - Evidence upload frequency
          - Compliance improvement areas
          - Risk factor changes
          
          Return JSON format:
          {
            "trends": [
              {
                "type": "improvement|decline|stability|volatility",
                "category": "Assessment Scores|Task Completion|Evidence Upload|Compliance",
                "description": "Trend description",
                "confidence": 0.0-1.0,
                "slope": number,
                "recommendation": "Action to take",
                "dataPoints": []
              }
            ],
            "insights": [
              {
                "title": "Insight title",
                "description": "Detailed insight",
                "impact": "positive|negative|neutral",
                "priority": "high|medium|low"
              }
            ],
            "predictions": [
              {
                "metric": "Compliance Score|Task Completion Rate|Evidence Uploads",
                "currentValue": number,
                "predictedValue": number,
                "confidence": 0.0-1.0,
                "timeframe": "1 month|3 months|6 months"
              }
            ]
          }`
        },
        {
          role: 'user',
          content: `Analyze this historical compliance data for trends and insights:
          
          ${JSON.stringify(historicalData, null, 2)}
          
          Provide comprehensive trend analysis and predictions.`
        }
      ],
      temperature: 0.2,
      max_tokens: 1200
    }),
  });

  const result = await response.json();
  try {
    return JSON.parse(result.choices[0].message.content);
  } catch {
    // Fallback response
    return {
      trends: [],
      insights: [],
      predictions: []
    };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const validator = new SecurityValidator(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  let context;
  try {
    context = await validator.authenticateRequest(req);
  } catch (error) {
    return validator.createErrorResponse((error as Error).message, 401, corsHeaders);
  }

  try {
    const { type, data }: AIRequest = await req.json();

    await validator.logAuditEvent(context, 'ai_request', 'ai_service', undefined, { type, input_size: JSON.stringify(data).length });

    let result;

    switch (type) {
      case 'document_classification':
        result = await classifyDocument(data.content, data.filename);
        break;
      
      case 'document_summary':
        result = await classifyDocument(data.content, data.filename);
        break;
      
      case 'gap_analysis':
        result = await analyzeGaps(data.answers, data.questions);
        break;
      
      case 'executive_summary':
        result = await generateExecutiveSummary(data.assessmentData, data.evidenceCount, data.taskStats);
        break;
      
      case 'dashboard_snapshot':
        result = await generateDashboardSnapshot(data.recentData);
        break;
      
      case 'task_generation':
        result = await generateTasksFromGaps(data.gaps);
        break;
      
      case 'report_generation':
        result = await generateReport(data.reportType, data.reportData, data.assessmentData, data.evidenceData);
        break;
      
      case 'smart_suggestion':
        result = await generateSmartSuggestion(data.question, data.questionId, data.pastAnswers, data.evidence);
        break;
      
      case 'anomaly_detection':
        result = await detectAnomalies(data.activityData);
        break;
      
      case 'trend_analysis':
        result = await analyzeTrends(data.historicalData);
        break;
      
      default:
        throw new Error('Invalid AI request type');
    }

    await validator.logAuditEvent(context, 'ai_response', 'ai_service', undefined, { type, success: true });

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-service function:', error);
    if (context) {
      await validator.logAuditEvent(context, 'ai_error', 'ai_service', undefined, { error: (error as Error).message }, false, (error as Error).message);
    }
    return validator.createErrorResponse((error as Error).message, 500, corsHeaders);
  }
});