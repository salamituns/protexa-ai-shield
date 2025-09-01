import { AlertTriangle, CheckCircle, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
    color: "bg-destructive text-destructive-foreground",
    bgColor: "bg-destructive/5 border-destructive/20",
    label: "Critical Risk"
  },
  high: {
    icon: AlertTriangle,
    color: "bg-warning text-warning-foreground", 
    bgColor: "bg-warning/5 border-warning/20",
    label: "High Risk"
  },
  medium: {
    icon: Clock,
    color: "bg-accent text-accent-foreground",
    bgColor: "bg-accent/5 border-accent/20", 
    label: "Medium Risk"
  },
  low: {
    icon: Clock,
    color: "bg-muted text-muted-foreground",
    bgColor: "bg-muted/5 border-muted/20",
    label: "Low Risk"
  },
  compliant: {
    icon: CheckCircle,
    color: "bg-success text-success-foreground",
    bgColor: "bg-success/5 border-success/20",
    label: "Compliant"
  }
};

export function RiskCard({ 
  title, 
  description, 
  riskLevel, 
  dueDate, 
  category, 
  actionRequired = false 
}: RiskCardProps) {
  const config = riskConfig[riskLevel];
  const Icon = config.icon;

  return (
    <Card className={`transition-all hover:shadow-md border ${config.bgColor}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className={`p-2 rounded-lg ${config.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm leading-tight text-foreground">
                {title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                {description}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs px-2 py-0.5">
              {category}
            </Badge>
            <Badge className={`text-xs px-2 py-0.5 ${config.color}`}>
              {config.label}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {dueDate && (
              <>
                <Clock className="h-3 w-3" />
                <span>Due {dueDate}</span>
              </>
            )}
          </div>
          
          {actionRequired && (
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
              Review
              <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}