import { useState } from 'react';
import { useAIService, AITrendAnalysisResult } from './useAIService';
import { useToast } from './use-toast';

export const useTrendAnalysis = () => {
  const { analyzeTrends, loading: aiLoading } = useAIService();
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeTrendsNow = async (historicalData: {
    assessments: Array<{ date: string; score: number; category: string }>;
    tasks: Array<{ date: string; created: number; completed: number; priority: string }>;
    evidence: Array<{ date: string; uploaded: number; category: string }>;
    timeRange: { start: string; end: string };
  }): Promise<AITrendAnalysisResult | null> => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeTrends(historicalData);
      return result;
    } catch (error) {
      console.error('Trend analysis error:', error);
      toast({
        title: "Trend Analysis Error",
        description: "Failed to analyze trends. Using fallback analysis.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateMockHistoricalData = (days: number = 90) => {
    const now = new Date();
    const data = {
      assessments: [],
      tasks: [],
      evidence: [],
      timeRange: {
        start: new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString(),
        end: now.toISOString()
      }
    };

    // Generate assessment data with trends
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const baseScore = 70 + (i / days) * 15; // Improving trend
      const score = baseScore + (Math.random() - 0.5) * 10; // Add some noise
      
      data.assessments.push({
        date: date.toISOString().split('T')[0],
        score: Math.max(0, Math.min(100, score)),
        category: ['Administrative', 'Physical', 'Technical'][Math.floor(Math.random() * 3)]
      });
    }

    // Generate task data
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const created = Math.floor(Math.random() * 5) + 1;
      const completed = Math.floor(created * (0.6 + Math.random() * 0.3)); // 60-90% completion
      
      data.tasks.push({
        date: date.toISOString().split('T')[0],
        created,
        completed,
        priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)]
      });
    }

    // Generate evidence data
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const uploaded = Math.floor(Math.random() * 8) + 2;
      
      data.evidence.push({
        date: date.toISOString().split('T')[0],
        uploaded,
        category: ['Policy', 'Training', 'Audit', 'Security'][Math.floor(Math.random() * 4)]
      });
    }

    return data;
  };

  const getTrendIcon = (type: string) => {
    switch (type) {
      case 'improvement': return 'TrendingUp';
      case 'decline': return 'TrendingDown';
      case 'stability': return 'Minus';
      case 'volatility': return 'Activity';
      default: return 'BarChart3';
    }
  };

  const getTrendColor = (type: string) => {
    switch (type) {
      case 'improvement': return 'text-green-600';
      case 'decline': return 'text-red-600';
      case 'stability': return 'text-blue-600';
      case 'volatility': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      case 'neutral': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTrendDescription = (trend: any) => {
    const typeMap = {
      'improvement': 'Positive trend detected',
      'decline': 'Declining trend detected',
      'stability': 'Stable performance',
      'volatility': 'High variability detected'
    };
    
    return typeMap[trend.type as keyof typeof typeMap] || 'Trend analysis';
  };

  const formatInsightTitle = (insight: any) => {
    const impactMap = {
      'positive': '✅',
      'negative': '⚠️',
      'neutral': 'ℹ️'
    };
    
    return `${impactMap[insight.impact as keyof typeof impactMap] || '📊'} ${insight.title}`;
  };

  const formatPredictionChange = (prediction: any) => {
    const change = prediction.predictedValue - prediction.currentValue;
    const changePercent = (change / prediction.currentValue) * 100;
    
    return {
      change,
      changePercent,
      isPositive: change > 0,
      isNegative: change < 0,
      isNeutral: change === 0
    };
  };

  return {
    analyzeTrendsNow,
    generateMockHistoricalData,
    getTrendIcon,
    getTrendColor,
    getImpactColor,
    getPriorityColor,
    formatTrendDescription,
    formatInsightTitle,
    formatPredictionChange,
    loading: aiLoading || isAnalyzing,
  };
};
