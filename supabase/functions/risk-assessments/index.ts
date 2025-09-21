import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Risk scoring algorithm
function calculateRiskScore(answers: Record<string, any>): { score: number; level: string } {
  let totalScore = 0;
  let maxScore = 0;

  Object.values(answers).forEach((answer: any) => {
    if (typeof answer === 'object' && answer.score !== undefined) {
      totalScore += answer.score;
      maxScore += answer.maxScore || 5;
    }
  });

  const percentageScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  
  let riskLevel = 'low';
  if (percentageScore >= 75) riskLevel = 'critical';
  else if (percentageScore >= 50) riskLevel = 'high';
  else if (percentageScore >= 25) riskLevel = 'medium';

  return { score: percentageScore, level: riskLevel };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const assessmentId = pathSegments[pathSegments.length - 1];

    switch (method) {
      case 'GET':
        if (assessmentId && assessmentId !== 'risk-assessments') {
          const { data: assessment, error } = await supabase
            .from('risk_assessments')
            .select('*')
            .eq('id', assessmentId)
            .single();

          if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
              status: 404,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          return new Response(JSON.stringify(assessment), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          const { data: assessments, error } = await supabase
            .from('risk_assessments')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
              status: 500,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          return new Response(JSON.stringify(assessments), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        const assessmentData = await req.json();
        
        // Calculate risk score if answers are provided
        let riskScore = null;
        let riskLevel = null;
        
        if (assessmentData.answers) {
          const scoreResult = calculateRiskScore(assessmentData.answers);
          riskScore = scoreResult.score;
          riskLevel = scoreResult.level;
        }

        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'risk_assessment_created',
          p_resource_type: 'risk_assessment',
          p_details: { 
            title: assessmentData.title,
            assessment_type: assessmentData.assessment_type,
            risk_score: riskScore,
            risk_level: riskLevel
          }
        });

        const { data: newAssessment, error: createError } = await supabase
          .from('risk_assessments')
          .insert([{
            ...assessmentData,
            conducted_by: user.id,
            risk_score: riskScore,
            risk_level: riskLevel,
            status: assessmentData.status || 'draft'
          }])
          .select()
          .single();

        if (createError) {
          return new Response(JSON.stringify({ error: createError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify(newAssessment), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        const updateData = await req.json();
        
        // Recalculate risk score if answers are being updated
        if (updateData.answers) {
          const scoreResult = calculateRiskScore(updateData.answers);
          updateData.risk_score = scoreResult.score;
          updateData.risk_level = scoreResult.level;
        }

        // Set completed_at if status is being changed to completed
        if (updateData.status === 'completed' && !updateData.completed_at) {
          updateData.completed_at = new Date().toISOString();
        }

        // Log audit event
        await supabase.rpc('log_audit_event', {
          p_action: 'risk_assessment_updated',
          p_resource_type: 'risk_assessment',
          p_resource_id: assessmentId,
          p_details: updateData
        });

        const { data: updatedAssessment, error: updateError } = await supabase
          .from('risk_assessments')
          .update(updateData)
          .eq('id', assessmentId)
          .select()
          .single();

        if (updateError) {
          return new Response(JSON.stringify({ error: updateError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify(updatedAssessment), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
  } catch (error) {
    console.error('Error in risk-assessments function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});