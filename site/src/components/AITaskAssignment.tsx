import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIService } from "@/hooks/useAIService";
import { useUsers } from "@/hooks/useUsers";
import { 
  Users, 
  Brain, 
  Clock, 
  CheckCircle2,
  Loader2,
  RefreshCw,
  UserCheck,
  AlertCircle
} from "lucide-react";

interface AITaskAssignmentProps {
  taskData: {
    title: string;
    description: string;
    module: string;
    priority: string;
    dueDate?: string;
  };
  onAssignmentAccepted?: (assignee: { userId: string; confidence: number; rationale: string }) => void;
  disabled?: boolean;
}

interface AISuggestion {
  suggestedAnswer: 'yes' | 'partial' | 'no';
  confidence: number;
  rationale: string;
  evidenceMatch?: string[];
}

export function AITaskAssignment({ 
  taskData, 
  onAssignmentAccepted, 
  disabled = false 
}: AITaskAssignmentProps) {
  const { generateSmartSuggestion, loading: aiLoading } = useAIService();
  const { users, loading: usersLoading } = useUsers();
  const [assignments, setAssignments] = useState<Array<{
    user: any;
    confidence: number;
    rationale: string;
    workload: number;
    expertise: string[];
  }>>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Analyze assignments when task data changes
  useEffect(() => {
    if (!disabled && taskData.title && taskData.description && users.length > 0) {
      analyzeAssignments();
    }
  }, [taskData.title, taskData.description, users, disabled]);

  const analyzeAssignments = async () => {
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // Analyze each user's suitability for the task
      const assignmentPromises = users.map(async (user) => {
        // Create a question-like prompt for AI analysis
        const question = `Should ${user.full_name || user.email} be assigned to this task: "${taskData.title}"?`;
        
        // Get AI suggestion for this user
        const suggestion = await generateSmartSuggestion(
          question,
          `assignment_${user.user_id}`,
          {}, // pastAnswers
          [] // evidence
        );

        // Calculate workload (simplified - in real app, this would be more sophisticated)
        const userTasks = 0; // This would come from actual task data
        const workload = Math.min(100, userTasks * 10); // 0-100 scale

        // Determine expertise areas (simplified)
        const expertise = ['HIPAA Compliance', 'Documentation', 'Process Management'];

        return {
          user,
          confidence: suggestion?.confidence || 0.5,
          rationale: suggestion?.rationale || 'AI analysis unavailable',
          workload,
          expertise
        };
      });

      const results = await Promise.all(assignmentPromises);
      
      // Sort by confidence and workload
      const sortedResults = results
        .filter(result => result.confidence > 0.3) // Filter out low confidence suggestions
        .sort((a, b) => {
          // Sort by confidence first, then by workload (lower is better)
          if (b.confidence !== a.confidence) {
            return b.confidence - a.confidence;
          }
          return a.workload - b.workload;
        })
        .slice(0, 3); // Top 3 suggestions

      setAssignments(sortedResults);
    } catch (err) {
      console.error('Error analyzing assignments:', err);
      setError('Failed to analyze task assignments');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAcceptAssignment = (assignment: typeof assignments[0]) => {
    if (onAssignmentAccepted) {
      onAssignmentAccepted({
        userId: assignment.user.user_id,
        confidence: assignment.confidence,
        rationale: assignment.rationale
      });
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-500';
    if (confidence >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getWorkloadColor = (workload: number) => {
    if (workload <= 30) return 'text-green-600';
    if (workload <= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (disabled) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            AI Assignment Suggestions
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={analyzeAssignments}
            disabled={isAnalyzing || aiLoading || usersLoading}
            className="gap-2"
          >
            {isAnalyzing || aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {isAnalyzing || aiLoading ? 'Analyzing...' : 'Re-analyze'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAnalyzing || aiLoading || usersLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={analyzeAssignments}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        ) : assignments.length > 0 ? (
          <div className="space-y-3">
            {assignments.map((assignment, index) => (
              <div key={assignment.user.user_id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={assignment.user.avatar_url} />
                      <AvatarFallback>
                        {assignment.user.full_name?.charAt(0) || assignment.user.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium text-sm">
                        {assignment.user.full_name || assignment.user.email}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {assignment.user.role || 'User'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      className={`${getConfidenceColor(assignment.confidence)} text-white text-xs`}
                    >
                      {Math.round(assignment.confidence * 100)}% match
                    </Badge>
                    {index === 0 && (
                      <Badge variant="outline" className="text-xs">
                        Recommended
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Rationale */}
                <p className="text-xs text-muted-foreground">
                  {assignment.rationale}
                </p>

                {/* Workload and Expertise */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs">
                      <Clock className="h-3 w-3" />
                      <span>Current Workload</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-muted rounded-full h-2">
                        <div 
                          className="bg-current h-2 rounded-full"
                          style={{ width: `${assignment.workload}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium ${getWorkloadColor(assignment.workload)}`}>
                        {assignment.workload}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs">
                      <Users className="h-3 w-3" />
                      <span>Expertise</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {assignment.expertise.slice(0, 2).map((skill, skillIndex) => (
                        <Badge key={skillIndex} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Accept Button */}
                <Button
                  size="sm"
                  onClick={() => handleAcceptAssignment(assignment)}
                  className="w-full gap-2"
                  variant={index === 0 ? "default" : "outline"}
                >
                  <UserCheck className="h-4 w-4" />
                  Assign to {assignment.user.full_name?.split(' ')[0] || assignment.user.email}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Click "Re-analyze" to get assignment suggestions
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
