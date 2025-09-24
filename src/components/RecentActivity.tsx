import { Clock, FileCheck, Upload, AlertTriangle, CheckCircle, User, FileText, CheckSquare, Filter } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useRecentActivity, RecentActivity as RecentActivityType } from "@/hooks/useRecentActivity";
import { useState } from "react";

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
    case "task":
      return CheckSquare;
    case "user":
      return User;
    case "report":
      return FileText;
    default:
      return Clock;
  }
};

const getStatusColor = (action: string) => {
  if (action.includes('completed') || action.includes('created') || action.includes('success')) {
    return "bg-success/10 text-success border-success/20";
  }
  if (action.includes('failed') || action.includes('error') || action.includes('warning')) {
    return "bg-warning/10 text-warning border-warning/20";
  }
  if (action.includes('pending') || action.includes('in_progress')) {
    return "bg-muted/10 text-muted-foreground";
  }
  return "bg-muted/10 text-muted-foreground";
};

const getStatusText = (action: string) => {
  if (action.includes('completed')) return 'completed';
  if (action.includes('created')) return 'completed';
  if (action.includes('failed') || action.includes('error')) return 'warning';
  if (action.includes('pending') || action.includes('in_progress')) return 'pending';
  return 'completed';
};

interface RecentActivityProps {
  limit?: number;
  showFilters?: boolean;
}

export function RecentActivity({ limit = 10, showFilters = false }: RecentActivityProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [filterUser, setFilterUser] = useState<string>('all');
  
  const { activities, loading, formatTimestamp, fetchRecentActivity } = useRecentActivity(limit);

  const handleFilterChange = (type: string, value: string) => {
    if (type === 'activity') {
      setFilterType(value);
    } else if (type === 'user') {
      setFilterUser(value);
    }
    
    // Apply filters
    const filters: any = {};
    if (value !== 'all') {
      if (type === 'activity') {
        filters.resource_type = value;
      } else if (type === 'user') {
        filters.user_id = value;
      }
    }
    
    fetchRecentActivity(filters);
  };

  if (loading) {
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
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-start gap-4 p-4 rounded-xl">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm bg-card">
      <CardHeader className="pb-6">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-3 text-xl font-light tracking-tight">
              <Clock className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
            <CardDescription className="font-light">
              Latest compliance updates and actions
            </CardDescription>
          </div>
          {showFilters && (
            <Button variant="outline" size="sm" className="font-light">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          )}
        </div>
        {showFilters && (
          <div className="flex gap-4 mt-4">
            <Select value={filterType} onValueChange={(value) => handleFilterChange('activity', value)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Activity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                <SelectItem value="risk_assessment">Assessments</SelectItem>
                <SelectItem value="task">Tasks</SelectItem>
                <SelectItem value="evidence">Evidence</SelectItem>
                <SelectItem value="report">Reports</SelectItem>
                <SelectItem value="user">Users</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterUser} onValueChange={(value) => handleFilterChange('user', value)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="User" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="me">My Activity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground font-light">No recent activity</p>
            <p className="text-xs text-muted-foreground mt-1">Activity will appear here as users perform actions</p>
          </div>
        ) : (
          activities.map((activity) => {
            const Icon = getActivityIcon(activity.activityType);
            const status = getStatusText(activity.action);
            return (
              <div key={activity.id} className="flex items-start gap-4 p-4 rounded-xl hover:bg-accent/50 transition-all duration-200 border border-transparent hover:border-border/50">
                <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium leading-tight">
                        {activity.displayTitle}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 font-light">
                        {activity.displayDescription}
                      </p>
                    </div>
                    
                    <Badge 
                      variant="secondary" 
                      className={cn("text-xs ml-2 shrink-0 font-light", getStatusColor(activity.action))}
                    >
                      {status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground font-light">
                    <span>{activity.userDisplayName}</span>
                    <span>•</span>
                    <span>{formatTimestamp(activity.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}