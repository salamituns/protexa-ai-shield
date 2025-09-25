import { useState } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface AIClassificationResult {
  category: string;
  tags: string[];
  summary: string;
}

export interface AIGapAnalysisResult {
  gaps: Array<{
    question_id: string;
    severity: 'High' | 'Medium' | 'Low';
    description: string;
    recommendation: string;
  }>;
}

export interface AIExecutiveSummaryResult {
  summary: string;
  keyRisks: string[];
  topActions: string[];
  sources: string[];
}

export interface AIDashboardSnapshotResult {
  snapshot: string;
  priorities: string[];
}

export interface AITaskGenerationResult {
  tasks: Array<{
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    estimated_hours: number;
  }>;
}

export const useAIService = () => {
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const classifyDocument = async (content: string, filename: string): Promise<AIClassificationResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'document_classification',
        data: { content, filename }
      });
      return result;
    } catch (error) {
      toast({
        title: "AI Classification Error",
        description: error instanceof Error ? error.message : "Failed to classify document",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const analyzeGaps = async (answers: Record<string, any>, questions: any[]): Promise<AIGapAnalysisResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'gap_analysis',
        data: { answers, questions }
      });
      return result;
    } catch (error) {
      toast({
        title: "AI Gap Analysis Error",
        description: error instanceof Error ? error.message : "Failed to analyze gaps",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateExecutiveSummary = async (
    assessmentData: any, 
    evidenceCount: number, 
    taskStats: any
  ): Promise<AIExecutiveSummaryResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'executive_summary',
        data: { assessmentData, evidenceCount, taskStats }
      });
      return result;
    } catch (error) {
      toast({
        title: "AI Summary Error",
        description: error instanceof Error ? error.message : "Failed to generate executive summary",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateDashboardSnapshot = async (recentData: any): Promise<AIDashboardSnapshotResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'dashboard_snapshot',
        data: { recentData }
      });
      return result;
    } catch (error) {
      toast({
        title: "AI Snapshot Error",
        description: error instanceof Error ? error.message : "Failed to generate dashboard snapshot",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateTasksFromGaps = async (gaps: any[]): Promise<AITaskGenerationResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'task_generation',
        data: { gaps }
      });
      return result;
    } catch (error) {
      toast({
        title: "AI Task Generation Error",
        description: error instanceof Error ? error.message : "Failed to generate tasks",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    classifyDocument,
    analyzeGaps,
    generateExecutiveSummary,
    generateDashboardSnapshot,
    generateTasksFromGaps,
  };
};