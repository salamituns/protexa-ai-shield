import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface RiskAssessment {
  id: string;
  title: string;
  assessment_type: string;
  questions?: any;
  answers?: any;
  risk_score?: number;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'in_progress' | 'completed' | 'approved';
  conducted_by?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  approved_at?: string;
}

export const useRiskAssessments = () => {
  const [assessments, setAssessments] = useState<RiskAssessment[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const data = await callFunction('risk-assessments');
      setAssessments(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch risk assessments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createAssessment = async (assessmentData: Partial<RiskAssessment>) => {
    try {
      const newAssessment = await callFunction('risk-assessments', 'POST', assessmentData);
      setAssessments(prev => [newAssessment, ...prev]);
      toast({
        title: "Success",
        description: "Risk assessment created successfully",
      });
      return newAssessment;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create risk assessment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateAssessment = async (assessmentId: string, updates: Partial<RiskAssessment>) => {
    try {
      const updatedAssessment = await callFunction(`risk-assessments/${assessmentId}`, 'PATCH', updates);
      setAssessments(prev => prev.map(assessment => 
        assessment.id === assessmentId ? updatedAssessment : assessment
      ));
      toast({
        title: "Success",
        description: "Risk assessment updated successfully",
      });
      return updatedAssessment;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update risk assessment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getAssessment = async (assessmentId: string) => {
    try {
      return await callFunction(`risk-assessments/${assessmentId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch risk assessment",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  return {
    assessments,
    loading,
    fetchAssessments,
    createAssessment,
    updateAssessment,
    getAssessment,
  };
};