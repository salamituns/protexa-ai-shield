import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RiskAssessmentQuestion {
  id: string;
  assessment_type: string;
  category: string;
  question_text: string;
  citation?: string;
  question_order: number;
  created_at: string;
  updated_at: string;
}

export const useRiskAssessmentQuestions = (assessmentType: string = 'hipaa') => {
  const [questions, setQuestions] = useState<RiskAssessmentQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('risk_assessment_questions')
        .select('*')
        .eq('assessment_type', assessmentType)
        .order('question_order', { ascending: true });

      if (error) {
        throw error;
      }

      setQuestions(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch questions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [assessmentType]);

  return {
    questions,
    loading,
    refetch: fetchQuestions,
  };
};