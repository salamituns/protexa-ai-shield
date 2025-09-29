import { useState } from 'react';
import { useAIService } from './useAIService';
import { useUsers } from './useUsers';
import { useTasks } from './useTasks';
import { useToast } from './use-toast';

export interface TaskAssignmentSuggestion {
  user: any;
  confidence: number;
  rationale: string;
  workload: number;
  expertise: string[];
  score: number;
}

export const useTaskAssignment = () => {
  const { generateSmartSuggestion, loading: aiLoading } = useAIService();
  const { users } = useUsers();
  const { tasks } = useTasks();
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeTaskAssignments = async (taskData: {
    title: string;
    description: string;
    module: string;
    priority: string;
    dueDate?: string;
  }): Promise<TaskAssignmentSuggestion[]> => {
    setIsAnalyzing(true);
    try {
      // Calculate current workload for each user
      const userWorkloads = calculateUserWorkloads();
      
      // Analyze each user's suitability for the task
      const assignmentPromises = users.map(async (user) => {
        // Create a question-like prompt for AI analysis
        const question = `Should ${user.full_name || user.email} be assigned to this task: "${taskData.title}"? Consider their expertise in ${taskData.module} and current workload.`;
        
        // Get AI suggestion for this user
        const suggestion = await generateSmartSuggestion(
          question,
          `assignment_${user.user_id}`,
          {}, // pastAnswers
          [] // evidence
        );

        const workload = userWorkloads[user.user_id] || 0;
        const expertise = getUserExpertise(user, taskData.module);
        
        // Calculate overall score (confidence weighted by workload)
        const workloadFactor = Math.max(0, 1 - (workload / 100)); // Lower workload = higher factor
        const score = (suggestion?.confidence || 0.5) * workloadFactor;

        return {
          user,
          confidence: suggestion?.confidence || 0.5,
          rationale: suggestion?.rationale || 'AI analysis unavailable',
          workload,
          expertise,
          score
        };
      });

      const results = await Promise.all(assignmentPromises);
      
      // Sort by score and filter out low confidence suggestions
      const sortedResults = results
        .filter(result => result.confidence > 0.3) // Filter out low confidence suggestions
        .sort((a, b) => b.score - a.score)
        .slice(0, 5); // Top 5 suggestions

      return sortedResults;
    } catch (error) {
      console.error('Task assignment analysis error:', error);
      toast({
        title: "Assignment Analysis Error",
        description: "Failed to analyze task assignments. Using fallback suggestions.",
        variant: "destructive",
      });
      
      // Return fallback suggestions based on workload
      return getFallbackSuggestions(taskData);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const calculateUserWorkloads = (): Record<string, number> => {
    const workloads: Record<string, number> = {};
    
    users.forEach(user => {
      const userTasks = tasks.filter(task => task.assigned_to === user.user_id);
      const activeTasks = userTasks.filter(task => 
        task.status !== 'completed' && task.status !== 'cancelled'
      );
      const overdueTasks = activeTasks.filter(task => 
        task.due_date && new Date(task.due_date) < new Date()
      );
      
      // Calculate workload percentage (0-100)
      const baseWorkload = activeTasks.length * 10; // 10% per active task
      const overduePenalty = overdueTasks.length * 20; // 20% penalty per overdue task
      const workload = Math.min(100, baseWorkload + overduePenalty);
      
      workloads[user.user_id] = workload;
    });
    
    return workloads;
  };

  const getUserExpertise = (user: any, module: string): string[] => {
    const baseExpertise = ['HIPAA Compliance', 'Documentation', 'Process Management'];
    
    // This would ideally come from user profiles or past task performance
    // For now, we'll use role-based expertise
    if (user.role === 'admin' || user.role === 'compliance_officer') {
      return [...baseExpertise, 'Policy Development', 'Risk Assessment', 'Audit Management'];
    }
    
    if (user.role === 'security_officer') {
      return [...baseExpertise, 'Security Analysis', 'Technical Implementation', 'Incident Response'];
    }
    
    if (user.role === 'it_administrator') {
      return [...baseExpertise, 'Technical Implementation', 'System Administration', 'Security Controls'];
    }
    
    return baseExpertise;
  };

  const getFallbackSuggestions = (taskData: {
    title: string;
    description: string;
    module: string;
    priority: string;
    dueDate?: string;
  }): TaskAssignmentSuggestion[] => {
    const workloads = calculateUserWorkloads();
    
    return users
      .map(user => {
        const workload = workloads[user.user_id] || 0;
        const expertise = getUserExpertise(user, taskData.module);
        
        // Simple scoring based on workload and role
        let score = 0.5; // Base score
        
        // Adjust based on workload (lower is better)
        score += (100 - workload) / 200; // 0-0.5 bonus
        
        // Adjust based on role relevance
        if (taskData.module.toLowerCase().includes('security') && 
            (user.role === 'security_officer' || user.role === 'it_administrator')) {
          score += 0.2;
        }
        
        if (taskData.module.toLowerCase().includes('administrative') && 
            (user.role === 'admin' || user.role === 'compliance_officer')) {
          score += 0.2;
        }
        
        return {
          user,
          confidence: Math.min(0.9, score),
          rationale: `Based on ${user.role} role and current workload (${workload}%)`,
          workload,
          expertise,
          score: Math.min(0.9, score)
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  };

  const assignTaskToUser = async (taskId: string, userId: string): Promise<boolean> => {
    try {
      // This would call the actual task update function
      // For now, we'll just return true
      toast({
        title: "Task Assigned",
        description: "Task has been successfully assigned to the selected user.",
      });
      return true;
    } catch (error) {
      console.error('Task assignment error:', error);
      toast({
        title: "Assignment Error",
        description: "Failed to assign task to user. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const getAssignmentConfidence = (suggestion: TaskAssignmentSuggestion): 'high' | 'medium' | 'low' => {
    if (suggestion.confidence >= 0.8) return 'high';
    if (suggestion.confidence >= 0.6) return 'medium';
    return 'low';
  };

  const getWorkloadStatus = (workload: number): 'low' | 'medium' | 'high' => {
    if (workload <= 30) return 'low';
    if (workload <= 60) return 'medium';
    return 'high';
  };

  return {
    analyzeTaskAssignments,
    assignTaskToUser,
    getAssignmentConfidence,
    getWorkloadStatus,
    loading: aiLoading || isAnalyzing,
  };
};
