import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RiskAssessmentSession {
  id: string;
  assessment_id: string;
  user_id: string;
  status: 'in_progress' | 'completed';
  current_question_index: number;
  risk_score?: number;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  started_at: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  assessment_title?: string;
  assessment_type?: string;
}

export const useRiskAssessmentSessions = () => {
  const [sessions, setSessions] = useState<RiskAssessmentSession[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('risk_assessment_sessions')
        .select(`
          *,
          risk_assessments!inner(title, assessment_type)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const sessionsWithAssessmentData = data?.map(session => ({
        ...session,
        assessment_title: session.risk_assessments.title,
        assessment_type: session.risk_assessments.assessment_type,
        status: session.status as 'in_progress' | 'completed',
        current_question_index: session.current_question_index || 0,
        risk_level: session.risk_level as 'low' | 'medium' | 'high' | 'critical' | undefined,
      })) || [];

      setSessions(sessionsWithAssessmentData as RiskAssessmentSession[]);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch sessions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createSession = async (assessmentId: string) => {
    try {
      const { data, error } = await supabase
        .from('risk_assessment_sessions')
        .insert({
          assessment_id: assessmentId,
          user_id: (await supabase.auth.getUser()).data.user?.id,
          status: 'in_progress',
          current_question_index: 0,
        })
        .select()
        .single();

      if (error) throw error;

      setSessions(prev => [data as RiskAssessmentSession, ...prev]);
      return data as RiskAssessmentSession;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create session",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateSession = async (sessionId: string, updates: Partial<RiskAssessmentSession>) => {
    try {
      const { data, error } = await supabase
        .from('risk_assessment_sessions')
        .update(updates)
        .eq('id', sessionId)
        .select()
        .single();

      if (error) throw error;

      setSessions(prev => prev.map(session => 
        session.id === sessionId ? { ...session, ...data } as RiskAssessmentSession : session
      ));
      return data as RiskAssessmentSession;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update session",
        variant: "destructive",
      });
      throw error;
    }
  };

  const saveSessionResponses = async (sessionId: string, responses: Record<string, any>) => {
    try {
      // First, get the session to find the assessment_id
      const { data: session, error: sessionError } = await supabase
        .from('risk_assessment_sessions')
        .select('assessment_id')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      // Delete existing responses for this session
      await supabase
        .from('risk_assessment_responses')
        .delete()
        .eq('session_id', sessionId);

      // Get current user
      const { data: userData } = await supabase.auth.getUser();

      // Insert new responses
      const responseData = Object.entries(responses).map(([questionId, answer]) => ({
        assessment_id: session.assessment_id,
        session_id: sessionId,
        question_id: questionId,
        response: answer.response,
        notes: answer.notes,
        evidence_file_name: answer.evidence?.name,
        user_id: userData.user?.id,
      }));

      if (responseData.length > 0) {
        const { error } = await supabase
          .from('risk_assessment_responses')
          .insert(responseData);

        if (error) throw error;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save responses",
        variant: "destructive",
      });
      throw error;
    }
  };

  const loadSessionResponses = async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('risk_assessment_responses')
        .select('question_id, response, notes, evidence_file_name')
        .eq('session_id', sessionId);

      if (error) throw error;

      const responses: Record<string, any> = {};
      data?.forEach(response => {
        responses[response.question_id] = {
          response: response.response,
          notes: response.notes,
          evidence: response.evidence_file_name ? { name: response.evidence_file_name } : undefined,
        };
      });

      return responses;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load responses",
        variant: "destructive",
      });
      return {};
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return {
    sessions,
    loading,
    fetchSessions,
    createSession,
    updateSession,
    saveSessionResponses,
    loadSessionResponses,
  };
};