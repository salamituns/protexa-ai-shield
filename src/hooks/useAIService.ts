import { useState } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface AIClassificationResult {
  category: string;
  tags: string[];
  summary: string;
  hipaaSections: Array<{
    section: string;
    confidence: number;
    relevance: string;
    requirements: string[];
  }>;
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

export interface AISmartSuggestionResult {
  suggestedAnswer: 'yes' | 'partial' | 'no';
  confidence: number;
  rationale: string;
  evidenceMatch?: string[];
}

export interface AIReportResult {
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
}

export interface AIAnomalyDetectionResult {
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
}

export interface AITrendAnalysisResult {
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

  const generateSmartSuggestion = async (
    question: string, 
    questionId: string, 
    pastAnswers: Record<string, any> = {}, 
    evidence: any[] = []
  ): Promise<AISmartSuggestionResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'smart_suggestion',
        data: { 
          question, 
          questionId, 
          pastAnswers, 
          evidence: evidence.map(e => ({
            title: e.title || e.file_name,
            category: e.category,
            summary: e.summary || e.description
          }))
        }
      });
      return result;
    } catch (error) {
      console.error('AI Service Error:', error);
      
      // Provide a fallback suggestion when AI service is unavailable
      const fallbackSuggestion: AISmartSuggestionResult = {
        suggestedAnswer: 'partial',
        confidence: 0.4,
        rationale: 'AI service temporarily unavailable. Based on the question context, a "Partial" response is often appropriate for HIPAA compliance questions that require ongoing attention.',
        evidenceMatch: evidence.slice(0, 2).map(e => e.title || e.file_name || 'Unknown')
      };
      
      // Don't show error toast for fallback, just return the suggestion
      return fallbackSuggestion;
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (
    reportType: string,
    reportData: any,
    assessmentData: any = {},
    evidenceData: any[] = []
  ): Promise<AIReportResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'report_generation',
        data: { 
          reportType,
          reportData,
          assessmentData,
          evidenceData: evidenceData.map(e => ({
            title: e.title || e.file_name,
            category: e.category,
            summary: e.summary || e.description,
            uploaded_at: e.uploaded_at || e.created_at
          }))
        }
      });
      return result;
    } catch (error) {
      console.error('AI Report Generation Error:', error);
      toast({
        title: "Report Generation Error",
        description: error instanceof Error ? error.message : "Failed to generate AI report",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const detectAnomalies = async (activityData: any): Promise<AIAnomalyDetectionResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'anomaly_detection',
        data: { activityData }
      });
      return result;
    } catch (error) {
      console.error('AI Anomaly Detection Error:', error);
      toast({
        title: "Anomaly Detection Error",
        description: error instanceof Error ? error.message : "Failed to detect anomalies",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const analyzeTrends = async (historicalData: any): Promise<AITrendAnalysisResult | null> => {
    setLoading(true);
    try {
      const result = await callFunction('ai-service', 'POST', {
        type: 'trend_analysis',
        data: { historicalData }
      });
      return result;
    } catch (error) {
      console.error('AI Trend Analysis Error:', error);
      toast({
        title: "Trend Analysis Error",
        description: error instanceof Error ? error.message : "Failed to analyze trends",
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
    generateSmartSuggestion,
    generateReport,
    detectAnomalies,
    analyzeTrends,
  };
};