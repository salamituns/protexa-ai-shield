import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEvidenceLinking } from '@/hooks/useEvidenceLinking';
import { Link, ExternalLink, RefreshCw, Loader2 } from 'lucide-react';

interface LinkedEvidenceProps {
  questionId: string;
  questionText: string;
  onEvidenceSelect?: (evidenceId: string) => void;
  showSimilar?: boolean;
  maxItems?: number;
}

export const LinkedEvidence = ({ 
  questionId, 
  questionText, 
  onEvidenceSelect,
  showSimilar = false,
  maxItems = 5
}: LinkedEvidenceProps) => {
  const { getLinkedEvidence, getSimilarEvidence, refreshAllLinks, isLoading } = useEvidenceLinking();
  const [linkedEvidence, setLinkedEvidence] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadLinkedEvidence();
  }, [questionId, showSimilar]);

  const loadLinkedEvidence = async () => {
    try {
      const evidence = showSimilar 
        ? getSimilarEvidence(questionId)
        : getLinkedEvidence(questionId);
      
      setLinkedEvidence(evidence.slice(0, maxItems));
    } catch (error) {
      console.error('Error loading linked evidence:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAllLinks();
      await loadLinkedEvidence();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleEvidenceClick = (evidenceId: string) => {
    if (onEvidenceSelect) {
      onEvidenceSelect(evidenceId);
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            {showSimilar ? 'Finding Similar Evidence...' : 'Loading Linked Evidence...'}
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (linkedEvidence.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">
              {showSimilar ? 'Similar Evidence' : 'Linked Evidence'}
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
              ? 'No similar evidence found. Try refreshing or add more evidence.'
              : 'No evidence linked to this question yet.'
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
            {showSimilar ? 'Similar Evidence' : 'Linked Evidence'} ({linkedEvidence.length})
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
            {linkedEvidence.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleEvidenceClick(item.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium truncate">
                      {item.metadata?.title || item.text.substring(0, 50)}...
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {item.text}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(item.similarity * 100)}% match
                      </Badge>
                      {item.metadata?.category && (
                        <Badge variant="outline" className="text-xs">
                          {item.metadata.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEvidenceClick(item.id);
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
