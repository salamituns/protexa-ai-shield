import { FileCheck, Upload, BarChart3, Shield, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const quickActions = [
  {
    title: "Risk Assessment",
    description: "Begin compliance evaluation",
    icon: FileCheck,
    action: "assessment",
  },
  {
    title: "Upload Evidence",
    description: "Add documentation",
    icon: Upload,
    action: "upload",
  },
  {
    title: "Generate Report", 
    description: "Create audit report",
    icon: BarChart3,
    action: "report",
  },
  {
    title: "Security Training",
    description: "Access training modules",
    icon: Shield,
    action: "training",
  }
];

export function QuickActions() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAction = (action: string) => {
    switch (action) {
      case 'assessment':
        navigate('/risk-assessments');
        break;
      case 'upload':
        navigate('/evidence-management');
        break;
      case 'report':
        navigate('/reports');
        break;
      case 'training':
        toast({
          title: "Coming Soon",
          description: "Security training modules will be available in the next update.",
        });
        break;
      default:
        console.log(`Unknown action: ${action}`);
    }
  };

  return (
    <Card className="border-0 shadow-sm bg-card">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-xl font-light tracking-tight">
          <Zap className="h-5 w-5 text-primary" />
          Quick Actions
        </CardTitle>
        <CardDescription className="font-light">
          Essential compliance workflows
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.action}
              variant="ghost"
              className="h-auto p-4 justify-start w-full hover:bg-accent/50 border border-transparent hover:border-border/50 rounded-xl transition-all duration-200"
              onClick={() => handleAction(action.action)}
            >
              <div className="flex items-center gap-4 w-full">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <div className="font-medium text-sm">{action.title}</div>
                  <div className="text-xs text-muted-foreground font-light mt-0.5">{action.description}</div>
                </div>
              </div>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}