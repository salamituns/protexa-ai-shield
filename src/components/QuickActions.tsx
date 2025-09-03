import { FileCheck, Upload, BarChart3, Shield, Plus, PlayCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const quickActions = [
  {
    title: "Start Risk Assessment",
    description: "Begin a new HIPAA compliance evaluation",
    icon: FileCheck,
    action: "assessment",
    variant: "default" as const,
    color: "bg-primary text-primary-foreground"
  },
  {
    title: "Upload Evidence",
    description: "Add compliance documentation",
    icon: Upload,
    action: "upload",
    variant: "secondary" as const,
    color: "bg-secondary text-secondary-foreground"
  },
  {
    title: "Generate Report",
    description: "Create audit-ready compliance report",
    icon: BarChart3,
    action: "report",
    variant: "outline" as const,
    color: "bg-accent text-accent-foreground"
  },
  {
    title: "Security Training",
    description: "Access HIPAA training modules",
    icon: Shield,
    action: "training",
    variant: "ghost" as const,
    color: "bg-muted text-muted-foreground"
  }
];

export function QuickActions() {
  const handleAction = (action: string) => {
    // TODO: Implement navigation or action handling
    console.log(`Executing action: ${action}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlayCircle className="h-5 w-5 text-primary" />
          Quick Actions
        </CardTitle>
        <CardDescription>
          Start common compliance tasks and workflows
        </CardDescription>
      </CardHeader>
      
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.action}
              variant={action.variant}
              className="h-auto p-4 justify-start"
              onClick={() => handleAction(action.action)}
            >
              <div className="flex items-center gap-3 w-full">
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{action.title}</div>
                  <div className="text-xs opacity-75 leading-tight break-words">{action.description}</div>
                </div>
              </div>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}