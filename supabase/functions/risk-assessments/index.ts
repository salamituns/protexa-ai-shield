import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { SecurityValidator } from '../_shared/security.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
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
    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const assessmentId = pathSegments[pathSegments.length - 1];

    switch (method) {
      case 'GET':
        if (assessmentId && assessmentId !== 'risk-assessments') {
          if (!validator.validateUUID(assessmentId)) {
            return validator.createErrorResponse('Invalid assessment ID format', 400, corsHeaders);
          }

          const { data: assessment, error } = await validator.supabase
            .from('risk_assessments')
            .select('*')
            .eq('id', assessmentId)
            .single();

          if (error) {
            await validator.logAuditEvent(context, 'risk_assessment_read_failed', 'risk_assessment', assessmentId, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 404, corsHeaders);
          }

          await validator.logAuditEvent(context, 'risk_assessment_read', 'risk_assessment', assessmentId);
          return new Response(JSON.stringify(assessment), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } else {
          const { data: assessments, error } = await validator.supabase
            .from('risk_assessments')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) {
            await validator.logAuditEvent(context, 'risk_assessments_list_failed', 'risk_assessment', undefined, { error: error.message }, false, error.message);
            return validator.createErrorResponse(error.message, 500, corsHeaders);
          }

          await validator.logAuditEvent(context, 'risk_assessments_listed', 'risk_assessment', undefined, { count: assessments.length });
          return new Response(JSON.stringify(assessments), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

      case 'POST':
        const assessmentData = await req.json();
        
        // Validate required fields
        const validationErrors = validator.validateRequired(assessmentData, ['title']);
        validationErrors.push(...validator.validateStringLength(assessmentData, 'title', 1, 255));
        
        if (assessmentData.assessment_type) {
          const validTypes = ['general', 'technical', 'administrative', 'physical', 'hipaa'];
          if (!validTypes.includes(assessmentData.assessment_type)) {
            validationErrors.push({ field: 'assessment_type', message: 'Invalid assessment type' });
          }
        }

        if (validationErrors.length > 0) {
          await validator.logAuditEvent(context, 'risk_assessment_create_failed', 'risk_assessment', undefined, { errors: validationErrors }, false, 'Validation failed');
          return validator.createErrorResponse(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
        }

        // Sanitize inputs
        const sanitizedData = {
          ...assessmentData,
          title: validator.sanitizeString(assessmentData.title),
          assessment_type: assessmentData.assessment_type || 'general'
        };
        
        // Calculate risk score if answers are provided
        let riskScore = null;
        let riskLevel = null;
        
        if (assessmentData.answers && typeof assessmentData.answers === 'object') {
          const scoreResult = calculateRiskScore(assessmentData.answers);
          riskScore = scoreResult.score;
          riskLevel = scoreResult.level;
        }

        // Log audit event
        await validator.logAuditEvent(context, 'risk_assessment_created', 'risk_assessment', undefined, { 
          title: sanitizedData.title,
          assessment_type: sanitizedData.assessment_type,
          risk_score: riskScore,
          risk_level: riskLevel
        });

        const { data: newAssessment, error: createError } = await validator.supabase
          .from('risk_assessments')
          .insert([{
            ...sanitizedData,
            conducted_by: context.user.id,
            risk_score: riskScore,
            risk_level: riskLevel,
            status: assessmentData.status || 'draft'
          }])
          .select()
          .single();

        if (createError) {
          await validator.logAuditEvent(context, 'risk_assessment_create_failed', 'risk_assessment', undefined, { error: createError.message }, false, createError.message);
          return validator.createErrorResponse(createError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify(newAssessment), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      case 'PATCH':
        if (!validator.validateUUID(assessmentId)) {
          return validator.createErrorResponse('Invalid assessment ID format', 400, corsHeaders);
        }

        const updateData = await req.json();
        
        // Validate and sanitize update data
        if (updateData.title) {
          const titleErrors = validator.validateStringLength(updateData, 'title', 1, 255);
          if (titleErrors.length > 0) {
            return validator.createErrorResponse(`Validation failed: ${titleErrors.map(e => e.message).join(', ')}`, 400, corsHeaders);
          }
          updateData.title = validator.sanitizeString(updateData.title);
        }

        if (updateData.assessment_type) {
          const validTypes = ['general', 'technical', 'administrative', 'physical', 'hipaa'];
          if (!validTypes.includes(updateData.assessment_type)) {
            return validator.createErrorResponse('Invalid assessment type', 400, corsHeaders);
          }
        }

        if (updateData.status) {
          const validStatuses = ['draft', 'in_progress', 'completed', 'approved'];
          if (!validStatuses.includes(updateData.status)) {
            return validator.createErrorResponse('Invalid status', 400, corsHeaders);
          }
        }
        
        // Recalculate risk score if answers are being updated
        if (updateData.answers && typeof updateData.answers === 'object') {
          const scoreResult = calculateRiskScore(updateData.answers);
          updateData.risk_score = scoreResult.score;
          updateData.risk_level = scoreResult.level;
        }

        // Set completed_at if status is being changed to completed
        if (updateData.status === 'completed' && !updateData.completed_at) {
          updateData.completed_at = new Date().toISOString();
        }

        // Log audit event
        await validator.logAuditEvent(context, 'risk_assessment_updated', 'risk_assessment', assessmentId, updateData);

        const { data: updatedAssessment, error: updateError } = await validator.supabase
          .from('risk_assessments')
          .update(updateData)
          .eq('id', assessmentId)
          .select()
          .single();

        if (updateError) {
          await validator.logAuditEvent(context, 'risk_assessment_update_failed', 'risk_assessment', assessmentId, { error: updateError.message }, false, updateError.message);
          return validator.createErrorResponse(updateError.message, 500, corsHeaders);
        }

        return new Response(JSON.stringify(updatedAssessment), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      default:
        await validator.logAuditEvent(context, 'invalid_method', 'risk_assessment', undefined, { method: req.method }, false, 'Method not allowed');
        return validator.createErrorResponse('Method not allowed', 405, corsHeaders);
    }
  } catch (error) {
    console.error('Error in risk-assessments function:', error);
    if (context) {
      await validator.logAuditEvent(context, 'risk_assessment_operation_failed', 'risk_assessment', undefined, { error: (error as Error).message }, false, (error as Error).message);
    }
    return validator.createErrorResponse((error as Error).message, 500, corsHeaders);
  }
});