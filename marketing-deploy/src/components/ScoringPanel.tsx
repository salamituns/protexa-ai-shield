import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Shield, 
  Lock, 
  Server,
  Lightbulb
} from 'lucide-react';

interface ScoringPanelProps {
  adminScore: number;
  physicalScore: number;
  technicalScore: number;
  overallScore: number;
}

export function ScoringPanel({ 
  adminScore, 
  physicalScore, 
  technicalScore, 
  overallScore 
}: ScoringPanelProps) {
  const getRiskLevel = (score: number) => {
    if (score >= 85) return { level: 'Low', color: 'text-success', bg: 'bg-success/10' };
    if (score >= 70) return { level: 'Medium', color: 'text-accent', bg: 'bg-accent/10' };
    return { level: 'High', color: 'text-destructive', bg: 'bg-destructive/10' };
  };

  const overallRisk = getRiskLevel(overallScore);

  const insights = [
    {
      type: 'warning',
      message: 'Physical access controls need attention. Consider implementing badge-based entry systems.',
      icon: AlertTriangle
    },
    {
      type: 'success',
      message: 'Strong technical safeguards in place. Great job on access controls and encryption.',
      icon: CheckCircle
    },
    {
      type: 'info',
      message: 'Recommend quarterly staff training on HIPAA policies to improve administrative score.',
      icon: Lightbulb
    }
  ];

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Compliance Score
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">{overallScore}%</div>
            <Badge variant="secondary" className={`${overallRisk.bg} ${overallRisk.color} mt-2`}>
              {overallRisk.level} Risk
            </Badge>
          </div>
          
          <Progress value={overallScore} className="h-3" />
          
          <p className="text-sm text-muted-foreground text-center">
            Overall HIPAA compliance readiness
          </p>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Category Scores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Administrative */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Administrative</span>
              </div>
              <span className="text-sm font-bold">{adminScore}%</span>
            </div>
            <Progress value={adminScore} className="h-2" />
          </div>

          {/* Physical */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-secondary" />
                <span className="text-sm font-medium">Physical</span>
              </div>
              <span className="text-sm font-bold">{physicalScore}%</span>
            </div>
            <Progress value={physicalScore} className="h-2" />
          </div>

          {/* Technical */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium">Technical</span>
              </div>
              <span className="text-sm font-bold">{technicalScore}%</span>
            </div>
            <Progress value={technicalScore} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {insights.map((insight, index) => (
            <Alert key={index} className="border-l-4 border-l-primary">
              <insight.icon className="h-4 w-4" />
              <AlertDescription className="text-sm">
                {insight.message}
              </AlertDescription>
            </Alert>
          ))}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Progress Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-success">27</div>
              <div className="text-xs text-muted-foreground">Answered</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-muted-foreground">8</div>
              <div className="text-xs text-muted-foreground">Remaining</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}