import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIService, AITaskEnhancementResult } from "@/hooks/useAIService";
import { 
  Sparkles, 
  Clock, 
  Users, 
  FileText, 
  Shield,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Copy,
  Edit3
} from "lucide-react";

interface TaskEnhancementProps {
  taskData: {
    title: string;
    description: string;
    module: string;
    priority: string;
  };
  onEnhancementAccepted?: (enhancement: AITaskEnhancementResult) => void;
  disabled?: boolean;
}

export function TaskEnhancement({ 
  taskData, 
  onEnhancementAccepted, 
  disabled = false 
}: TaskEnhancementProps) {
  const { enhanceTaskDescription, loading: aiLoading } = useAIService();
  const [enhancementResult, setEnhancementResult] = useState<AITaskEnhancementResult | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  // Auto-enhance when task data changes
  useEffect(() => {
    if (!disabled && taskData.title && taskData.description) {
      enhanceTask();
    }
  }, [taskData.title, taskData.description, disabled]);

  const enhanceTask = async () => {
    setIsEnhancing(true);
    setError(null);
    
    try {
      const result = await enhanceTaskDescription(taskData);
      if (result) {
        setEnhancementResult(result);
      }
    } catch (err) {
      console.error('Error enhancing task:', err);
      setError('Failed to enhance task description');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleAcceptEnhancement = () => {
    if (enhancementResult && onEnhancementAccepted) {
      onEnhancementAccepted(enhancementResult);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (disabled) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Task Enhancement
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={enhanceTask}
            disabled={isEnhancing || aiLoading}
            className="gap-2"
          >
            {isEnhancing || aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {isEnhancing || aiLoading ? 'Enhancing...' : 'Re-enhance'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isEnhancing || aiLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <Sparkles className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={enhanceTask}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        ) : enhancementResult ? (
          <>
            {/* Enhanced Description */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Edit3 className="h-4 w-4" />
                  Enhanced Description
                </h4>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowOriginal(!showOriginal)}
                    className="text-xs"
                  >
                    {showOriginal ? 'Show Enhanced' : 'Show Original'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(enhancementResult.enhancedDescription)}
                    className="text-xs"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <Textarea
                value={showOriginal ? taskData.description : enhancementResult.enhancedDescription}
                readOnly
                className="min-h-[100px] text-sm"
                placeholder="Enhanced task description will appear here..."
              />
            </div>

            {/* Implementation Steps */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Implementation Steps
              </h4>
              <div className="space-y-2">
                {enhancementResult.steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Badge variant="outline" className="text-xs mt-0.5">
                      {index + 1}
                    </Badge>
                    <span className="text-sm flex-1">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Task Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Estimated Hours */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Estimated Hours
                </h4>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <span className="text-lg font-semibold">{enhancementResult.estimatedHours}</span>
                  <span className="text-sm text-muted-foreground ml-1">hours</span>
                </div>
              </div>

              {/* Required Skills */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Required Skills
                </h4>
                <div className="flex flex-wrap gap-1">
                  {enhancementResult.requiredSkills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Compliance Notes */}
            {enhancementResult.complianceNotes.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Compliance Notes
                </h4>
                <div className="space-y-1">
                  {enhancementResult.complianceNotes.map((note, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs p-2 bg-amber-50 dark:bg-amber-950/20 rounded">
                      <CheckCircle2 className="h-3 w-3 mt-0.5 text-amber-600 flex-shrink-0" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HIPAA References */}
            {enhancementResult.hipaaReferences.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  HIPAA References
                </h4>
                <div className="space-y-1">
                  {enhancementResult.hipaaReferences.map((reference, index) => (
                    <div key={index} className="text-xs font-mono p-2 bg-blue-50 dark:bg-blue-950/20 rounded">
                      {reference}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accept Button */}
            {onEnhancementAccepted && (
              <Button 
                onClick={handleAcceptEnhancement}
                className="w-full gap-2"
                size="sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                Accept AI Enhancement
              </Button>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Click "Re-enhance" to improve task description
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}