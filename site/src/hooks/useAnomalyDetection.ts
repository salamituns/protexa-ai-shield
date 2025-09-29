import { useState } from 'react';
import { useAIService, AIAnomalyDetectionResult } from './useAIService';
import { useToast } from './use-toast';

export const useAnomalyDetection = () => {
  const { detectAnomalies, loading: aiLoading } = useAIService();
  const { toast } = useToast();
  const [isDetecting, setIsDetecting] = useState(false);

  const detectAnomaliesNow = async (activityData: {
    uploads: Array<{ date: string; count: number; user: string }>;
    assessments: Array<{ date: string; score: number; user: string }>;
    tasks: Array<{ date: string; created: number; completed: number; user: string }>;
    accessLogs: Array<{ date: string; count: number; user: string; action: string }>;
    timeRange: { start: string; end: string };
  }): Promise<AIAnomalyDetectionResult | null> => {
    setIsDetecting(true);
    try {
      const result = await detectAnomalies(activityData);
      return result;
    } catch (error) {
      console.error('Anomaly detection error:', error);
      toast({
        title: "Anomaly Detection Error",
        description: "Failed to detect anomalies. Using fallback analysis.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsDetecting(false);
    }
  };

  const generateMockActivityData = (days: number = 30) => {
    const now = new Date();
    const data = {
      uploads: [],
      assessments: [],
      tasks: [],
      accessLogs: [],
      timeRange: {
        start: new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString(),
        end: now.toISOString()
      }
    };

    // Generate upload data with some anomalies
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const baseCount = Math.floor(Math.random() * 5) + 2;
      const count = i === days - 1 ? baseCount * 3 : baseCount; // Spike on last day
      
      data.uploads.push({
        date: date.toISOString().split('T')[0],
        count,
        user: `user${Math.floor(Math.random() * 3) + 1}`
      });
    }

    // Generate assessment data with some drops
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const baseScore = 75 + Math.random() * 20;
      const score = i === days - 2 ? baseScore * 0.7 : baseScore; // Drop on second to last day
      
      data.assessments.push({
        date: date.toISOString().split('T')[0],
        score,
        user: `user${Math.floor(Math.random() * 3) + 1}`
      });
    }

    // Generate task data with bottlenecks
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const created = Math.floor(Math.random() * 3) + 1;
      const completed = Math.random() > 0.6 ? Math.floor(created * 0.8) : 0; // Low completion rate
      
      data.tasks.push({
        date: date.toISOString().split('T')[0],
        created,
        completed,
        user: `user${Math.floor(Math.random() * 3) + 1}`
      });
    }

    // Generate access log data
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
      const count = Math.floor(Math.random() * 20) + 5;
      
      data.accessLogs.push({
        date: date.toISOString().split('T')[0],
        count,
        user: `user${Math.floor(Math.random() * 3) + 1}`,
        action: Math.random() > 0.5 ? 'login' : 'view'
      });
    }

    return data;
  };

  const getAnomalySeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getAnomalyTypeIcon = (type: string) => {
    switch (type) {
      case 'upload_spike': return 'Upload';
      case 'assessment_drop': return 'TrendingDown';
      case 'task_bottleneck': return 'CheckSquare';
      case 'access_anomaly': return 'Users';
      case 'compliance_risk': return 'Shield';
      default: return 'Activity';
    }
  };

  const formatAnomalyDescription = (anomaly: any) => {
    const typeMap = {
      'upload_spike': 'Unusual increase in evidence uploads',
      'assessment_drop': 'Significant drop in assessment scores',
      'task_bottleneck': 'Tasks created but not completed',
      'access_anomaly': 'Unusual access patterns detected',
      'compliance_risk': 'Potential compliance risk identified'
    };
    
    return typeMap[anomaly.type as keyof typeof typeMap] || 'Anomaly detected';
  };

  return {
    detectAnomaliesNow,
    generateMockActivityData,
    getAnomalySeverityColor,
    getAnomalyTypeIcon,
    formatAnomalyDescription,
    loading: aiLoading || isDetecting,
  };
};
