import { Clock, FileCheck, Upload, AlertTriangle, CheckCircle, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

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
      return "bg-success/10 text-success";
    case "warning":
      return "bg-warning/10 text-warning";
    case "pending":
      return "bg-accent/10 text-accent";
    default:
      return "bg-muted/10 text-muted-foreground";
  }
};

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Recent Activity
        </CardTitle>
        <CardDescription>
          Latest compliance actions and system updates
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {recentActivities.map((activity) => {
          const Icon = getActivityIcon(activity.type);
          return (
            <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
              <div className="p-2 rounded-lg bg-primary/10">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-medium text-foreground">
                    {activity.title}
                  </h4>
                  {activity.status && (
                    <Badge 
                      variant="outline" 
                      className={`text-xs px-2 py-0.5 ${getStatusColor(activity.status)}`}
                    >
                      {activity.status}
                    </Badge>
                  )}
                </div>
                
                <p className="text-xs text-muted-foreground">
                  {activity.description}
                </p>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>{activity.user}</span>
                  </div>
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