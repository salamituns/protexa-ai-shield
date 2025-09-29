import { Shield, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ComplianceScoreProps {
  score: number;
  trend: "up" | "down" | "stable";
  lastUpdated: string;
}

export function ComplianceScore({ score, trend, lastUpdated }: ComplianceScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning"; 
    return "text-destructive";
  };

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-success" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-destructive" />;
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="border-0 shadow-sm bg-card">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-xl font-light tracking-tight">
          <Shield className="h-5 w-5 text-primary" />
          Compliance Score
        </CardTitle>
        <CardDescription className="font-light">
          Current HIPAA compliance rating
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        <div className="flex items-end gap-3">
          <span className={cn("text-5xl font-extralight tabular-nums tracking-tight", getScoreColor(score))}>
            {score}
          </span>
          <span className="text-xl text-muted-foreground mb-2 font-light">%</span>
          <div className="flex items-center gap-2 ml-4 mb-2">
            {getTrendIcon()}
            <span className="text-sm text-muted-foreground font-light">vs last month</span>
          </div>
        </div>

        <Progress value={score} className="h-1.5 bg-muted/30" />

        <div className="grid grid-cols-3 gap-6 pt-4">
          <div className="text-center space-y-2">
            <div className="text-2xl font-light text-success tabular-nums">12</div>
            <div className="text-xs text-muted-foreground font-light uppercase tracking-wide">Compliant</div>
          </div>
          <div className="text-center space-y-2">
            <div className="text-2xl font-light text-warning tabular-nums">3</div>
            <div className="text-xs text-muted-foreground font-light uppercase tracking-wide">In Progress</div>
          </div>
          <div className="text-center space-y-2">
            <div className="text-2xl font-light text-destructive tabular-nums">2</div>
            <div className="text-xs text-muted-foreground font-light uppercase tracking-wide">At Risk</div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground pt-4 border-t border-border/50 font-light">
          Last updated {lastUpdated}
        </div>
      </CardContent>
    </Card>
  );
}