import { useState } from 'react';
import { useAIService, AIPriorityScoreResult } from './useAIService';
import { useToast } from './use-toast';

export const usePriorityScoring = () => {
  const { calculatePriorityScore, loading: aiLoading } = useAIService();
  const { toast } = useToast();
  const [isCalculating, setIsCalculating] = useState(false);

  const calculateTaskPriority = async (taskData: {
    title: string;
    description: string;
    module: string;
    dueDate?: string;
    complianceContext?: any;
    evidenceCount?: number;
    riskLevel?: string;
  }): Promise<AIPriorityScoreResult | null> => {
    setIsCalculating(true);
    try {
      const result = await calculatePriorityScore(taskData);
      return result;
    } catch (error) {
      console.error('Priority scoring error:', error);
      toast({
        title: "Priority Scoring Error",
        description: "Failed to calculate task priority. Using default priority.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsCalculating(false);
    }
  };

  const getPriorityFromScore = (score: number): 'low' | 'medium' | 'high' | 'critical' => {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return 'AlertTriangle';
      case 'high': return 'TrendingUp';
      case 'medium': return 'Clock';
      case 'low': return 'CheckCircle2';
      default: return 'Clock';
    }
  };

  return {
    calculateTaskPriority,
    getPriorityFromScore,
    getPriorityColor,
    getPriorityIcon,
    loading: aiLoading || isCalculating,
  };
};
