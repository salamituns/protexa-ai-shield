import { Shield, TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ComplianceScoreProps {
  score: number;
  trend: "up" | "down" | "stable";
  lastUpdated: string;
}

export function ComplianceScore({ score, trend, lastUpdated }: ComplianceScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-success";
    if (score >= 70) return "text-warning";
    return "text-destructive";
  };

  const getScoreBackground = (score: number) => {
    if (score >= 85) return "bg-success/10";
    if (score >= 70) return "bg-warning/10";
    return "bg-destructive/10";
  };

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-success" />;
      case "down":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return <Shield className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-0 ${getScoreBackground(score)} opacity-50`} />
      <CardHeader className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <CardTitle className="text-lg font-semibold">Compliance Score</CardTitle>
          </div>
          {getTrendIcon()}
        </div>
        <CardDescription>
          Overall HIPAA compliance rating • Last updated {lastUpdated}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="relative space-y-4">
        <div className="flex items-end gap-2">
          <span className={`text-4xl font-bold ${getScoreColor(score)}`}>
            {score}
          </span>
          <span className="text-lg text-muted-foreground mb-1">/100</span>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress to full compliance</span>
            <span className="font-medium">{score}%</span>
          </div>
          <Progress 
            value={score} 
            className="h-2"
          />
        </div>
        
        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-lg font-semibold text-success">12</div>
            <div className="text-xs text-muted-foreground">Compliant</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-warning">3</div>
            <div className="text-xs text-muted-foreground">In Progress</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-destructive">2</div>
            <div className="text-xs text-muted-foreground">At Risk</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}