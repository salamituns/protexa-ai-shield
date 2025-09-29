import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Clock, Plus } from "lucide-react";
import { AIGapAnalysisResult } from "@/hooks/useAIService";

interface AIGapAnalysisProps {
  gaps: AIGapAnalysisResult['gaps'];
  onCreateTask: (gap: AIGapAnalysisResult['gaps'][0]) => void;
}

export const AIGapAnalysis = ({ gaps, onCreateTask }: AIGapAnalysisProps) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'destructive';
      case 'Medium': return 'secondary';
      case 'Low': return 'outline';
      default: return 'outline';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'High': return <AlertTriangle className="h-4 w-4" />;
      case 'Medium': return <Clock className="h-4 w-4" />;
      case 'Low': return <CheckCircle className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  if (gaps.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            AI Gap Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            No significant compliance gaps identified. Great work!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          AI Gap Analysis
          <Badge variant="secondary">{gaps.length} gaps found</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {gaps.map((gap, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                {getSeverityIcon(gap.severity)}
                <Badge variant={getSeverityColor(gap.severity) as any}>
                  {gap.severity} Risk
                </Badge>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onCreateTask(gap)}
                className="flex items-center gap-1"
              >
                <Plus className="h-3 w-3" />
                Create Task
              </Button>
            </div>
            
            <div>
              <h4 className="font-medium text-sm mb-1">Gap Identified</h4>
              <p className="text-sm text-muted-foreground">{gap.description}</p>
            </div>
            
            <div>
              <h4 className="font-medium text-sm mb-1">Recommendation</h4>
              <p className="text-sm">{gap.recommendation}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};