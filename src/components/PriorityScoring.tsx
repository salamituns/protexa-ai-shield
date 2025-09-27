import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIService, AIPriorityScoreResult } from "@/hooks/useAIService";
import { 
  Brain, 
  AlertTriangle, 
  Clock, 
  Shield, 
  TrendingUp,
  Loader2,
  RefreshCw,
  CheckCircle2
} from "lucide-react";

interface PriorityScoringProps {
  taskData: {
    title: string;
    description: string;
    module: string;
    dueDate?: string;
    complianceContext?: any;
    evidenceCount?: number;
    riskLevel?: string;
  };
  onPriorityAccepted?: (priority: AIPriorityScoreResult) => void;
  disabled?: boolean;
}

export function PriorityScoring({ 
  taskData, 
  onPriorityAccepted, 
  disabled = false 
}: PriorityScoringProps) {
  const { calculatePriorityScore, loading: aiLoading } = useAIService();
  const [priorityResult, setPriorityResult] = useState<AIPriorityScoreResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-calculate priority when task data changes
  useEffect(() => {
    if (!disabled && taskData.title && taskData.description) {
      calculatePriority();
    }
  }, [taskData.title, taskData.description, disabled]);

  const calculatePriority = async () => {
    setIsCalculating(true);
    setError(null);
    
    try {
      const result = await calculatePriorityScore(taskData);
      if (result) {
        setPriorityResult(result);
      }
    } catch (err) {
      console.error('Error calculating priority:', err);
      setError('Failed to calculate priority score');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleAcceptPriority = () => {
    if (priorityResult && onPriorityAccepted) {
      onPriorityAccepted(priorityResult);
    }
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
      case 'critical': return AlertTriangle;
      case 'high': return TrendingUp;
      case 'medium': return Clock;
      case 'low': return CheckCircle2;
      default: return Clock;
    }
  };

  if (disabled) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            AI Priority Analysis
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={calculatePriority}
            disabled={isCalculating || aiLoading}
            className="gap-2"
          >
            {isCalculating || aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {isCalculating || aiLoading ? 'Analyzing...' : 'Recalculate'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isCalculating || aiLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={calculatePriority}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        ) : priorityResult ? (
          <>
            {/* Priority Score Display */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {(() => {
                  const PriorityIcon = getPriorityIcon(priorityResult.priority);
                  return <PriorityIcon className="h-6 w-6 text-primary" />;
                })()}
                <div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      className={`${getPriorityColor(priorityResult.priority)} text-white`}
                    >
                      {priorityResult.priority.toUpperCase()}
                    </Badge>
                    <span className="text-sm font-medium">
                      Score: {priorityResult.score}/100
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {priorityResult.rationale}
                  </p>
                </div>
              </div>
            </div>

            {/* Score Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Priority Score</span>
                <span>{priorityResult.score}/100</span>
              </div>
              <Progress 
                value={priorityResult.score} 
                className="h-2"
              />
            </div>

            {/* Factor Breakdown */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Priority Factors
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Compliance Impact</span>
                    <span>{priorityResult.factors.complianceImpact}/10</span>
                  </div>
                  <Progress value={priorityResult.factors.complianceImpact * 10} className="h-1" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Urgency</span>
                    <span>{priorityResult.factors.urgency}/10</span>
                  </div>
                  <Progress value={priorityResult.factors.urgency * 10} className="h-1" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Complexity</span>
                    <span>{priorityResult.factors.complexity}/10</span>
                  </div>
                  <Progress value={priorityResult.factors.complexity * 10} className="h-1" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Business Risk</span>
                    <span>{priorityResult.factors.businessRisk}/10</span>
                  </div>
                  <Progress value={priorityResult.factors.businessRisk * 10} className="h-1" />
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {priorityResult.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">AI Recommendations</h4>
                <div className="space-y-1">
                  {priorityResult.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs">
                      <CheckCircle2 className="h-3 w-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                      <span>{recommendation}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accept Button */}
            {onPriorityAccepted && (
              <Button 
                onClick={handleAcceptPriority}
                className="w-full gap-2"
                size="sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                Accept AI Priority
              </Button>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Click "Recalculate" to analyze task priority
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}