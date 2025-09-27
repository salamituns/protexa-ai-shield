import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIService, AIAnomalyDetectionResult } from "@/hooks/useAIService";
import { 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Upload,
  CheckSquare,
  Clock,
  Shield,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Activity,
  AlertCircle
} from "lucide-react";

interface AnomalyDetectionProps {
  onAnomalyClick?: (anomaly: any) => void;
  autoRefresh?: boolean;
  refreshInterval?: number; // in minutes
  disabled?: boolean;
}

export function AnomalyDetection({ 
  onAnomalyClick, 
  autoRefresh = true, 
  refreshInterval = 5,
  disabled = false 
}: AnomalyDetectionProps) {
  const { detectAnomalies, loading: aiLoading } = useAIService();
  const [anomalyResult, setAnomalyResult] = useState<AIAnomalyDetectionResult | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedAnomalies, setExpandedAnomalies] = useState<Set<number>>(new Set());
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  // Auto-refresh effect
  useEffect(() => {
    if (!disabled && autoRefresh) {
      detectAnomaliesNow();
      
      const interval = setInterval(() => {
        detectAnomaliesNow();
      }, refreshInterval * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [disabled, autoRefresh, refreshInterval]);

  const detectAnomaliesNow = async () => {
    setIsDetecting(true);
    setError(null);
    
    try {
      // Generate mock activity data for demonstration
      const activityData = generateMockActivityData();
      
      const result = await detectAnomalies(activityData);
      if (result) {
        setAnomalyResult(result);
        setLastRefresh(new Date());
      }
    } catch (err) {
      console.error('Anomaly detection error:', err);
      // Use fallback data when AI service is unavailable
      const fallbackResult = generateFallbackAnomalyResult();
      setAnomalyResult(fallbackResult);
      setLastRefresh(new Date());
    } finally {
      setIsDetecting(false);
    }
  };

  const generateMockActivityData = () => {
    const now = new Date();
    const days = 30;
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

  const generateFallbackAnomalyResult = () => {
    return {
      summary: {
        totalAnomalies: 3,
        criticalCount: 1,
        highCount: 1,
        mediumCount: 1,
        lowCount: 0
      },
      anomalies: [
        {
          type: 'upload_spike',
          severity: 'critical' as const,
          description: 'Unusual spike in evidence uploads detected',
          confidence: 0.85,
          detectedAt: new Date().toISOString(),
          recommendations: [
            'Review recent upload patterns',
            'Verify upload sources are legitimate',
            'Check for potential data breach indicators'
          ],
          affectedUsers: ['user1', 'user2'],
          dataPoints: { spike: 300, baseline: 50 }
        },
        {
          type: 'assessment_drop',
          severity: 'high' as const,
          description: 'Significant drop in assessment scores',
          confidence: 0.78,
          detectedAt: new Date(Date.now() - 3600000).toISOString(),
          recommendations: [
            'Review recent assessment changes',
            'Check for training gaps',
            'Investigate compliance issues'
          ],
          affectedUsers: ['user1'],
          dataPoints: { current: 45, previous: 78 }
        },
        {
          type: 'task_bottleneck',
          severity: 'medium' as const,
          description: 'Tasks created but not completed',
          confidence: 0.65,
          detectedAt: new Date(Date.now() - 7200000).toISOString(),
          recommendations: [
            'Review task assignment process',
            'Check for resource constraints',
            'Improve task prioritization'
          ],
          affectedUsers: ['user1', 'user2', 'user3'],
          dataPoints: { created: 15, completed: 3 }
        }
      ],
      baseline: {
        avgUploadsPerDay: 8.5,
        avgAssessmentScore: 72.3,
        avgTaskCompletionRate: 0.68,
        avgAccessPerDay: 24.1
      }
    };
  };

  const toggleAnomalyExpansion = (index: number) => {
    const newExpanded = new Set(expandedAnomalies);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedAnomalies(newExpanded);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return AlertTriangle;
      case 'high': return AlertCircle;
      case 'medium': return Clock;
      case 'low': return Activity;
      default: return Activity;
    }
  };

  const getAnomalyTypeIcon = (type: string) => {
    switch (type) {
      case 'upload_spike': return Upload;
      case 'assessment_drop': return TrendingUp;
      case 'task_bottleneck': return CheckSquare;
      case 'access_anomaly': return Users;
      case 'compliance_risk': return Shield;
      default: return Activity;
    }
  };

  if (disabled) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Anomaly Detection
            {anomalyResult && (
              <Badge variant="outline" className="text-amber-600 border-amber-300">
                {anomalyResult.summary.totalAnomalies} detected
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {lastRefresh && (
              <span className="text-xs text-muted-foreground">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </span>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={detectAnomaliesNow}
              disabled={isDetecting || aiLoading}
              className="gap-2"
            >
              {isDetecting || aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isDetecting || aiLoading ? 'Detecting...' : 'Refresh'}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isDetecting || aiLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={detectAnomaliesNow}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        ) : anomalyResult ? (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {anomalyResult.summary.criticalCount}
                </div>
                <div className="text-xs text-muted-foreground">Critical</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {anomalyResult.summary.highCount}
                </div>
                <div className="text-xs text-muted-foreground">High</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {anomalyResult.summary.mediumCount}
                </div>
                <div className="text-xs text-muted-foreground">Medium</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {anomalyResult.summary.lowCount}
                </div>
                <div className="text-xs text-muted-foreground">Low</div>
              </div>
            </div>

            {/* Anomalies List */}
            <div className="space-y-3">
              {anomalyResult.anomalies.map((anomaly, index) => {
                const SeverityIcon = getSeverityIcon(anomaly.severity);
                const TypeIcon = getAnomalyTypeIcon(anomaly.type);
                const isExpanded = expandedAnomalies.has(index);

                return (
                  <div 
                    key={index} 
                    className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => onAnomalyClick?.(anomaly)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <TypeIcon className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge 
                              className={`${getSeverityColor(anomaly.severity)} text-white text-xs`}
                            >
                              <SeverityIcon className="h-3 w-3 mr-1" />
                              {anomaly.severity.toUpperCase()}
                            </Badge>
                            <span className="text-sm font-medium">
                              {anomaly.type.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {anomaly.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="text-xs font-medium">
                            {Math.round(anomaly.confidence * 100)}% confidence
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(anomaly.detectedAt).toLocaleString()}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleAnomalyExpansion(index);
                          }}
                        >
                          {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="space-y-3 pt-3 border-t">
                        <div>
                          <h4 className="text-sm font-medium mb-2">Recommendations</h4>
                          <div className="space-y-1">
                            {anomaly.recommendations.map((rec, recIndex) => (
                              <div key={recIndex} className="flex items-start gap-2 text-xs">
                                <CheckSquare className="h-3 w-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                                <span>{rec}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium mb-2">Affected Users</h4>
                          <div className="flex flex-wrap gap-1">
                            {anomaly.affectedUsers.map((user, userIndex) => (
                              <Badge key={userIndex} variant="secondary" className="text-xs">
                                {user}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {anomaly.dataPoints && (
                          <div>
                            <h4 className="text-sm font-medium mb-2">Data Points</h4>
                            <div className="text-xs font-mono bg-muted p-2 rounded">
                              {JSON.stringify(anomaly.dataPoints, null, 2)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Baseline Metrics */}
            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium mb-3">Baseline Metrics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {anomalyResult.baseline.avgUploadsPerDay.toFixed(1)}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg Uploads/Day</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {anomalyResult.baseline.avgAssessmentScore.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Avg Assessment Score</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {(anomalyResult.baseline.avgTaskCompletionRate * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Task Completion Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {anomalyResult.baseline.avgAccessPerDay.toFixed(1)}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg Access/Day</div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <AlertTriangle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Click "Refresh" to start anomaly detection
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}