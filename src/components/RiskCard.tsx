import { AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type RiskLevel = "critical" | "high" | "medium" | "low" | "compliant";

interface RiskCardProps {
  title: string;
  description: string;
  riskLevel: RiskLevel;
  dueDate?: string;
  category: string;
  actionRequired?: boolean;
}

const riskConfig = {
  critical: {
    icon: AlertTriangle,
    color: "text-destructive",
    iconBg: "bg-destructive/10",
    badgeBg: "bg-destructive/10 text-destructive border-destructive/20",
    label: "Critical"
  },
  high: {
    icon: AlertTriangle,
    color: "text-warning", 
    iconBg: "bg-warning/10",
    badgeBg: "bg-warning/10 text-warning border-warning/20",
    label: "High"
  },
  medium: {
    icon: Clock,
    color: "text-muted-foreground",
    iconBg: "bg-muted/20", 
    badgeBg: "bg-muted/10 text-muted-foreground",
    label: "Medium"
  },
  low: {
    icon: Clock,
    color: "text-muted-foreground",
    iconBg: "bg-muted/10",
    badgeBg: "bg-muted/10 text-muted-foreground",
    label: "Low"
  },
  compliant: {
    icon: CheckCircle,
    color: "text-success",
    iconBg: "bg-success/10",
    badgeBg: "bg-success/10 text-success border-success/20",
    label: "Compliant"
  }
};

export function RiskCard({ 
  title, 
  description, 
  riskLevel, 
  dueDate, 
  category, 
  actionRequired 
}: RiskCardProps) {
  const config = riskConfig[riskLevel];
  const Icon = config.icon;

  return (
    <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-all duration-200">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("p-2.5 rounded-lg", config.iconBg)}>
              <Icon className={cn("h-4 w-4", config.color)} />
            </div>
            <Badge variant="secondary" className={cn("text-xs font-light", config.badgeBg)}>
              {config.label}
            </Badge>
          </div>
          {actionRequired && (
            <Badge variant="outline" className="text-xs font-light border-warning text-warning">
              Action Required
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <h3 className="font-medium text-sm leading-tight mb-2">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed font-light">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs border-t border-border/50 pt-4">
          <div>
            <span className="text-muted-foreground font-light">Category: </span>
            <span className="font-medium">{category}</span>
          </div>
          {dueDate && (
            <div>
              <span className="text-muted-foreground font-light">Due: </span>
              <span className="font-medium">{dueDate}</span>
            </div>
          )}
        </div>

        {actionRequired && (
          <Button size="sm" variant="outline" className="w-full font-light rounded-lg">
            Review
          </Button>
        )}
      </CardContent>
    </Card>
  );
}