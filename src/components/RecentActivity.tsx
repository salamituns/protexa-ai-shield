import { Clock, FileCheck, Upload, AlertTriangle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ActivityItem {
  id: string;
  type: "assessment" | "upload" | "alert" | "compliance";
  title: string;
  description: string;
  timestamp: string;
  user: string;
  status?: "completed" | "pending" | "warning";
}

const recentActivities: ActivityItem[] = [
  {
    id: "1",
    type: "assessment",
    title: "Risk Assessment Completed",
    description: "Administrative Safeguards evaluation finished",
    timestamp: "2 hours ago",
    user: "Sarah Johnson",
    status: "completed"
  },
  {
    id: "2", 
    type: "upload",
    title: "New Policy Document",
    description: "Data Backup & Recovery Policy v2.1 uploaded",
    timestamp: "4 hours ago",
    user: "Mike Chen",
    status: "completed"
  },
  {
    id: "3",
    type: "alert",
    title: "Compliance Deadline Approaching",
    description: "Security Incident Response Plan review due in 7 days",
    timestamp: "1 day ago", 
    user: "System",
    status: "warning"
  },
  {
    id: "4",
    type: "compliance",
    title: "Audit Trail Generated",
    description: "Q4 compliance audit trail exported successfully",
    timestamp: "2 days ago",
    user: "Jessica Williams",
    status: "completed"
  }
];

const getActivityIcon = (type: string) => {
  switch (type) {
    case "assessment":
      return FileCheck;
    case "upload":
      return Upload;
    case "alert":
      return AlertTriangle;
    case "compliance":
      return CheckCircle;
    default:
      return Clock;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed":
      return "bg-success/10 text-success border-success/20";
    case "warning":
      return "bg-warning/10 text-warning border-warning/20";
    case "pending":
      return "bg-muted/10 text-muted-foreground";
    default:
      return "bg-muted/10 text-muted-foreground";
  }
};

export function RecentActivity() {
  return (
    <Card className="border-0 shadow-sm bg-card">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-xl font-light tracking-tight">
          <Clock className="h-5 w-5 text-primary" />
          Recent Activity
        </CardTitle>
        <CardDescription className="font-light">
          Latest compliance updates and actions
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {recentActivities.map((activity, index) => {
          const Icon = getActivityIcon(activity.type);
          return (
            <div key={index} className="flex items-start gap-4 p-4 rounded-xl hover:bg-accent/50 transition-all duration-200 border border-transparent hover:border-border/50">
              <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium leading-tight">
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 font-light">
                      {activity.description}
                    </p>
                  </div>
                  
                  {activity.status && (
                    <Badge 
                      variant="secondary" 
                      className={cn("text-xs ml-2 shrink-0 font-light", getStatusColor(activity.status))}
                    >
                      {activity.status}
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground font-light">
                  <span>{activity.user}</span>
                  <span>•</span>
                  <span>{activity.timestamp}</span>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}