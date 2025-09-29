import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface RecentActivity {
  id: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  user_id?: string;
  user_email?: string;
  details?: any;
  timestamp: string;
  // Computed fields for display
  displayTitle: string;
  displayDescription: string;
  activityType: 'assessment' | 'upload' | 'alert' | 'compliance' | 'task' | 'user' | 'report';
  userDisplayName: string;
}

const getActivityType = (action: string, resourceType?: string): RecentActivity['activityType'] => {
  // Map actions to activity types for display
  if (action.includes('assessment') || action.includes('risk_assessment')) {
    return 'assessment';
  }
  if (action.includes('upload') || action.includes('evidence')) {
    return 'upload';
  }
  if (action.includes('task')) {
    return 'task';
  }
  if (action.includes('user') || action.includes('login') || action.includes('register')) {
    return 'user';
  }
  if (action.includes('report')) {
    return 'report';
  }
  if (action.includes('alert') || action.includes('warning') || action.includes('critical')) {
    return 'alert';
  }
  if (action.includes('compliance') || action.includes('audit')) {
    return 'compliance';
  }
  return 'compliance'; // default
};

const getDisplayInfo = (activity: any): { title: string; description: string } => {
  const { action, resource_type, details } = activity;
  
  // Assessment activities
  if (action.includes('risk_assessment')) {
    if (action.includes('created')) {
      return {
        title: 'Risk Assessment Created',
        description: details?.title ? `"${details.title}" assessment started` : 'New risk assessment initiated'
      };
    }
    if (action.includes('completed')) {
      return {
        title: 'Risk Assessment Completed',
        description: details?.title ? `"${details.title}" assessment finished` : 'Risk assessment completed'
      };
    }
    if (action.includes('updated')) {
      return {
        title: 'Risk Assessment Updated',
        description: details?.title ? `"${details.title}" assessment modified` : 'Risk assessment updated'
      };
    }
  }
  
  // Task activities
  if (action.includes('task')) {
    if (action.includes('created')) {
      return {
        title: 'Task Created',
        description: details?.title ? `"${details.title}" task assigned` : 'New task created'
      };
    }
    if (action.includes('completed')) {
      return {
        title: 'Task Completed',
        description: details?.title ? `"${details.title}" task finished` : 'Task completed'
      };
    }
    if (action.includes('updated')) {
      return {
        title: 'Task Updated',
        description: details?.title ? `"${details.title}" task modified` : 'Task updated'
      };
    }
  }
  
  // Evidence/Upload activities
  if (action.includes('evidence') || action.includes('upload')) {
    return {
      title: 'Evidence Uploaded',
      description: details?.filename ? `"${details.filename}" uploaded` : 'New evidence document uploaded'
    };
  }
  
  // User activities
  if (action.includes('user')) {
    if (action.includes('created') || action.includes('register')) {
      return {
        title: 'User Registered',
        description: 'New user account created'
      };
    }
    if (action.includes('login')) {
      return {
        title: 'User Login',
        description: 'User signed in to the system'
      };
    }
  }
  
  // Report activities
  if (action.includes('report')) {
    if (action.includes('created')) {
      return {
        title: 'Report Generated',
        description: details?.title ? `"${details.title}" report created` : 'New compliance report generated'
      };
    }
  }
  
  // Default fallback
  return {
    title: action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    description: details?.title ? `"${details.title}" ${action.replace(/_/g, ' ')}` : `${action.replace(/_/g, ' ')} performed`
  };
};

const getUserDisplayName = (userEmail?: string): string => {
  if (!userEmail) return 'System';
  
  // Extract name from email
  const name = userEmail.split('@')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
};

const formatTimestamp = (timestamp: string): string => {
  const now = new Date();
  const activityTime = new Date(timestamp);
  const diffMs = now.getTime() - activityTime.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  
  return activityTime.toLocaleDateString();
};

export const useRecentActivity = (limit: number = 10) => {
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchRecentActivity = async (filters?: {
    action?: string;
    resource_type?: string;
    user_id?: string;
  }) => {
    setLoading(true);
    try {
      const data = await callFunction('audit-logs', 'GET', undefined, {
        ...filters,
        limit: limit.toString()
      });
      
      // Transform the data for display
      const transformedActivities: RecentActivity[] = data.map((activity: any) => {
        const displayInfo = getDisplayInfo(activity);
        return {
          id: activity.id,
          action: activity.action,
          resource_type: activity.resource_type,
          resource_id: activity.resource_id,
          user_id: activity.user_id,
          user_email: activity.user_email,
          details: activity.details,
          timestamp: activity.timestamp,
          displayTitle: displayInfo.title,
          displayDescription: displayInfo.description,
          activityType: getActivityType(activity.action, activity.resource_type),
          userDisplayName: getUserDisplayName(activity.user_email)
        };
      });
      
      setActivities(transformedActivities);
    } catch (error) {
      // If user doesn't have permission to view audit logs, show empty activities
      // instead of an error to prevent breaking the dashboard
      if (error instanceof Error && (
        error.message.includes('Insufficient permissions') || 
        error.message.includes('relationship') ||
        error.message.includes('schema cache')
      )) {
        console.warn('User does not have permission to view audit logs');
        setActivities([]);
      } else {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to fetch recent activity",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentActivity();
  }, [limit]);

  return {
    activities,
    loading,
    fetchRecentActivity,
    formatTimestamp
  };
};
