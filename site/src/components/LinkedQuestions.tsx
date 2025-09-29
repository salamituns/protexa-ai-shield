import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEvidenceLinking } from '@/hooks/useEvidenceLinking';
import { Link, ExternalLink, RefreshCw, Loader2 } from 'lucide-react';

interface LinkedQuestionsProps {
  evidenceId: string;
  evidenceTitle: string;
  onQuestionSelect?: (questionId: string) => void;
  showSimilar?: boolean;
  maxItems?: number;
}

export const LinkedQuestions = ({ 
  evidenceId, 
  evidenceTitle, 
  onQuestionSelect,
  showSimilar = false,
  maxItems = 5
}: LinkedQuestionsProps) => {
  const { getLinkedQuestions, getSimilarQuestions, refreshAllLinks, isLoading } = useEvidenceLinking();
  const [linkedQuestions, setLinkedQuestions] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadLinkedQuestions();
  }, [evidenceId, showSimilar]);

  const loadLinkedQuestions = async () => {
    try {
      const questions = showSimilar 
        ? getSimilarQuestions(evidenceId)
        : getLinkedQuestions(evidenceId);
      
      setLinkedQuestions(questions.slice(0, maxItems));
    } catch (error) {
      console.error('Error loading linked questions:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAllLinks();
      await loadLinkedQuestions();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleQuestionClick = (questionId: string) => {
    if (onQuestionSelect) {
      onQuestionSelect(questionId);
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            {showSimilar ? 'Finding Similar Questions...' : 'Loading Linked Questions...'}
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (linkedQuestions.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">
              {showSimilar ? 'Similar Questions' : 'Linked Questions'}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="h-6 w-6 p-0"
            >
              {isRefreshing ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            {showSimilar 
              ? 'No similar questions found. Try refreshing or add more questions.'
              : 'No questions linked to this evidence yet.'
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            {showSimilar ? 'Similar Questions' : 'Linked Questions'} ({linkedQuestions.length})
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-6 w-6 p-0"
          >
            {isRefreshing ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-48">
          <div className="space-y-3">
            {linkedQuestions.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleQuestionClick(item.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium line-clamp-2">
                      {item.text}
                    </h4>
                    {item.metadata?.citation && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {item.metadata.citation}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(item.similarity * 100)}% match
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuestionClick(item.id);
                    }}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
