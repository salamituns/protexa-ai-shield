import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIService, AITrendAnalysisResult } from "@/hooks/useAIService";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  BarChart3,
  Target,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Activity,
  Zap
} from "lucide-react";

interface TrendAnalysisProps {
  onTrendClick?: (trend: any) => void;
  onInsightClick?: (insight: any) => void;
  onPredictionClick?: (prediction: any) => void;
  autoRefresh?: boolean;
  refreshInterval?: number; // in minutes
  disabled?: boolean;
}

export function TrendAnalysis({ 
  onTrendClick, 
  onInsightClick,
  onPredictionClick,
  autoRefresh = true, 
  refreshInterval = 10,
  disabled = false 
}: TrendAnalysisProps) {
  const { analyzeTrends, loading: aiLoading } = useAIService();
  const [trendResult, setTrendResult] = useState<AITrendAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<'trends' | 'insights' | 'predictions'>('trends');

  // Auto-refresh effect
  useEffect(() => {
    if (!disabled && autoRefresh) {
      analyzeTrendsNow();
      
      const interval = setInterval(() => {
        analyzeTrendsNow();
      }, refreshInterval * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [disabled, autoRefresh, refreshInterval]);

  const analyzeTrendsNow = async () => {
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // Generate mock historical data for demonstration
      const historicalData = generateMockHistoricalData();
      
      const result = await analyzeTrends(historicalData);
      if (result) {
        setTrendResult(result);
        setLastRefresh(new Date());
      }
    } catch (err) {
      console.error('Trend analysis error:', err);
      // Use fallback data when AI service is unavailable
      const fallbackResult = generateFallbackTrendResult();
      setTrendResult(fallbackResult);
      setLastRefresh(new Date());
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateMockHistoricalData = () => {
    const now = new Date();
    const days = 90;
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

  const generateFallbackTrendResult = () => {
    return {
      trends: [
        {
          type: 'improvement' as const,
          category: 'Assessment Scores',
          description: 'Steady improvement in compliance assessment scores over the past 3 months',
          confidence: 0.82,
          slope: 2.3,
          recommendation: 'Continue current training programs and maintain focus on identified improvement areas',
          dataPoints: []
        },
        {
          type: 'decline' as const,
          category: 'Task Completion',
          description: 'Gradual decline in task completion rates, particularly for high-priority items',
          confidence: 0.75,
          slope: -1.8,
          recommendation: 'Review task assignment processes and consider additional resources for critical tasks',
          dataPoints: []
        },
        {
          type: 'stability' as const,
          category: 'Evidence Upload',
          description: 'Consistent evidence upload patterns with minimal variation',
          confidence: 0.68,
          slope: 0.2,
          recommendation: 'Maintain current evidence collection processes',
          dataPoints: []
        }
      ],
      insights: [
        {
          title: 'Training Program Effectiveness',
          description: 'Recent training initiatives have shown positive impact on assessment scores, particularly in administrative safeguards',
          impact: 'positive' as const,
          priority: 'high' as const
        },
        {
          title: 'Resource Allocation Gap',
          description: 'High-priority tasks are experiencing delays due to resource constraints and competing priorities',
          impact: 'negative' as const,
          priority: 'high' as const
        },
        {
          title: 'Process Standardization',
          description: 'Evidence collection processes are well-standardized and consistently followed across teams',
          impact: 'positive' as const,
          priority: 'medium' as const
        }
      ],
      predictions: [
        {
          metric: 'Compliance Score',
          currentValue: 78.5,
          predictedValue: 82.3,
          confidence: 0.79,
          timeframe: '3 months'
        },
        {
          metric: 'Task Completion Rate',
          currentValue: 0.68,
          predictedValue: 0.72,
          confidence: 0.65,
          timeframe: '1 month'
        },
        {
          metric: 'Evidence Uploads',
          currentValue: 45,
          predictedValue: 52,
          confidence: 0.71,
          timeframe: '2 months'
        }
      ]
    };
  };

  const toggleItemExpansion = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const getTrendIcon = (type: string) => {
    switch (type) {
      case 'improvement': return TrendingUp;
      case 'decline': return TrendingDown;
      case 'stability': return Minus;
      case 'volatility': return Activity;
      default: return BarChart3;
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

  if (disabled) {
    return null;
  }

  return (
    <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Trend Analysis
            {trendResult && (
              <Badge variant="outline" className="text-blue-600 border-blue-300">
                {trendResult.trends.length} trends, {trendResult.insights.length} insights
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
              onClick={analyzeTrendsNow}
              disabled={isAnalyzing || aiLoading}
              className="gap-2"
            >
              {isAnalyzing || aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isAnalyzing || aiLoading ? 'Analyzing...' : 'Refresh'}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAnalyzing || aiLoading ? (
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
            <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={analyzeTrendsNow}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        ) : trendResult ? (
          <>
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-muted p-1 rounded-lg">
              <Button
                variant={activeTab === 'trends' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('trends')}
                className="flex-1"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Trends ({trendResult.trends.length})
              </Button>
              <Button
                variant={activeTab === 'insights' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('insights')}
                className="flex-1"
              >
                <Target className="h-4 w-4 mr-2" />
                Insights ({trendResult.insights.length})
              </Button>
              <Button
                variant={activeTab === 'predictions' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('predictions')}
                className="flex-1"
              >
                <Zap className="h-4 w-4 mr-2" />
                Predictions ({trendResult.predictions.length})
              </Button>
            </div>

            {/* Trends Tab */}
            {activeTab === 'trends' && (
              <div className="space-y-3">
                {trendResult.trends.map((trend, index) => {
                  const TrendIcon = getTrendIcon(trend.type);
                  const itemId = `trend-${index}`;
                  const isExpanded = expandedItems.has(itemId);

                  return (
                    <div 
                      key={index} 
                      className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => onTrendClick?.(trend)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <TrendIcon className={`h-5 w-5 ${getTrendColor(trend.type)}`} />
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {trend.type.toUpperCase()}
                              </Badge>
                              <span className="text-sm font-medium">{trend.category}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {trend.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-xs font-medium">
                              {Math.round(trend.confidence * 100)}% confidence
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Slope: {trend.slope > 0 ? '+' : ''}{trend.slope.toFixed(2)}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleItemExpansion(itemId);
                            }}
                          >
                            {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 pt-3 border-t">
                          <div>
                            <h4 className="text-sm font-medium mb-2">Recommendation</h4>
                            <p className="text-xs text-muted-foreground">{trend.recommendation}</p>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-medium mb-2">Data Points</h4>
                            <div className="text-xs text-muted-foreground">
                              {trend.dataPoints.length} data points over time
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Insights Tab */}
            {activeTab === 'insights' && (
              <div className="space-y-3">
                {trendResult.insights.map((insight, index) => {
                  const itemId = `insight-${index}`;
                  const isExpanded = expandedItems.has(itemId);

                  return (
                    <div 
                      key={index} 
                      className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => onInsightClick?.(insight)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Target className={`h-5 w-5 ${getImpactColor(insight.impact)}`} />
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge className={`text-xs ${getPriorityColor(insight.priority)}`}>
                                {insight.priority.toUpperCase()}
                              </Badge>
                              <span className="text-sm font-medium">{insight.title}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {insight.description}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItemExpansion(itemId);
                          }}
                        >
                          {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 pt-3 border-t">
                          <div>
                            <h4 className="text-sm font-medium mb-2">Impact</h4>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getImpactColor(insight.impact)}`}
                            >
                              {insight.impact.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Predictions Tab */}
            {activeTab === 'predictions' && (
              <div className="space-y-3">
                {trendResult.predictions.map((prediction, index) => {
                  const itemId = `prediction-${index}`;
                  const isExpanded = expandedItems.has(itemId);
                  const change = prediction.predictedValue - prediction.currentValue;
                  const changePercent = (change / prediction.currentValue) * 100;

                  return (
                    <div 
                      key={index} 
                      className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => onPredictionClick?.(prediction)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Zap className="h-5 w-5 text-purple-600" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">{prediction.metric}</span>
                              <Badge variant="outline" className="text-xs">
                                {prediction.timeframe}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 mt-1">
                              <div className="text-xs text-muted-foreground">
                                Current: {prediction.currentValue.toFixed(1)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Predicted: {prediction.predictedValue.toFixed(1)}
                              </div>
                              <div className={`text-xs font-medium ${
                                change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-600'
                              }`}>
                                {change > 0 ? '+' : ''}{changePercent.toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-xs font-medium">
                              {Math.round(prediction.confidence * 100)}% confidence
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleItemExpansion(itemId);
                            }}
                          >
                            {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 pt-3 border-t">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-sm font-medium mb-2">Current Value</h4>
                              <div className="text-lg font-semibold">{prediction.currentValue.toFixed(1)}</div>
                            </div>
                            <div>
                              <h4 className="text-sm font-medium mb-2">Predicted Value</h4>
                              <div className="text-lg font-semibold">{prediction.predictedValue.toFixed(1)}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Click "Refresh" to start trend analysis
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}