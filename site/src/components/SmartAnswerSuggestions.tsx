import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAIService, AISmartSuggestionResult } from '@/hooks/useAIService';
import { 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Loader2,
  Lightbulb,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface SmartAnswerSuggestionsProps {
  question: string;
  questionId: string;
  pastAnswers?: Record<string, any>;
  evidence?: any[];
  onSuggestionAccepted: (suggestion: {
    response: string;
    confidence: number;
    rationale: string;
  }) => void;
  disabled?: boolean;
}

interface AISuggestion {
  suggestedAnswer: 'yes' | 'partial' | 'no';
  confidence: number;
  rationale: string;
  evidenceMatch?: string[];
}

export function SmartAnswerSuggestions({ 
  question, 
  questionId, 
  pastAnswers = {}, 
  evidence = [],
  onSuggestionAccepted,
  disabled = false
}: SmartAnswerSuggestionsProps) {
  const { generateSmartSuggestion, loading: aiLoading } = useAIService();
  const [suggestion, setSuggestion] = useState<AISuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate suggestion when component mounts or question changes
  useEffect(() => {
    if (!disabled && question && questionId) {
      generateSuggestion();
    }
  }, [question, questionId, disabled]);

  const generateSuggestion = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await generateSmartSuggestion(question, questionId, pastAnswers, evidence);
      
      if (result) {
        setSuggestion({
          suggestedAnswer: result.suggestedAnswer,
          confidence: result.confidence,
          rationale: result.rationale,
          evidenceMatch: result.evidenceMatch || []
        });
      } else {
        // Fallback suggestion if AI service fails
        setSuggestion({
          suggestedAnswer: 'partial',
          confidence: 0.5,
          rationale: 'AI service temporarily unavailable. Please review the question carefully and select the most appropriate answer.',
          evidenceMatch: []
        });
      }
    } catch (err) {
      console.error('Error generating suggestion:', err);
      setError('AI service temporarily unavailable');
      
      // Provide a fallback suggestion even on error
      setSuggestion({
        suggestedAnswer: 'partial',
        confidence: 0.3,
        rationale: 'Unable to generate AI suggestion. Please review the question and select the most appropriate answer based on your organization\'s compliance status.',
        evidenceMatch: []
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptSuggestion = () => {
    if (suggestion) {
      onSuggestionAccepted({
        response: suggestion.suggestedAnswer,
        confidence: suggestion.confidence,
        rationale: suggestion.rationale
      });
    }
  };

  const getAnswerIcon = (answer: string) => {
    switch (answer) {
      case 'yes': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'partial': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'no': return <XCircle className="h-4 w-4 text-red-500" />;
      default: return <Lightbulb className="h-4 w-4 text-blue-500" />;
    }
  };

  const getAnswerColor = (answer: string) => {
    switch (answer) {
      case 'yes': return 'text-green-600 bg-green-50 border-green-200';
      case 'partial': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'no': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (disabled) return null;

  return (
    <Card className="border-dashed border-2 border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            AI Answer Suggestion
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="h-6 w-6 p-0"
          >
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
        </CardTitle>
      </CardHeader>
      
      {expanded && (
        <CardContent className="pt-0 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing question and generating suggestion...
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-4">
              <p className="text-sm text-destructive mb-2">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={generateSuggestion}
                className="gap-2"
              >
                <Sparkles className="h-3 w-3" />
                Retry
              </Button>
            </div>
          ) : suggestion ? (
            <div className="space-y-4">
              {/* Suggestion Display */}
              <div className={`p-3 rounded-lg border ${getAnswerColor(suggestion.suggestedAnswer)}`}>
                <div className="flex items-center gap-2 mb-2">
                  {getAnswerIcon(suggestion.suggestedAnswer)}
                  <span className="font-medium capitalize">
                    Suggested: {suggestion.suggestedAnswer}
                  </span>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getConfidenceColor(suggestion.confidence)}`}
                  >
                    {Math.round(suggestion.confidence * 100)}% confidence
                  </Badge>
                </div>
                <p className="text-sm">{suggestion.rationale}</p>
              </div>

              {/* Evidence Matches */}
              {suggestion.evidenceMatch && suggestion.evidenceMatch.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    Related Evidence:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {suggestion.evidenceMatch.map((item, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t">
                <Button
                  size="sm"
                  onClick={handleAcceptSuggestion}
                  className="gap-2"
                >
                  <CheckCircle className="h-3 w-3" />
                  Accept Suggestion
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={generateSuggestion}
                  className="gap-2"
                >
                  <Sparkles className="h-3 w-3" />
                  Regenerate
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      )}
    </Card>
  );
}
