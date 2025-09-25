import { useState, useCallback, useEffect } from 'react';
import { embeddingService, SimilarityResult } from '@/services/embeddingService';
import { useEvidence } from '@/hooks/useEvidence';
import { useRiskAssessmentQuestions } from '@/hooks/useRiskAssessmentQuestions';
import { useToast } from '@/hooks/use-toast';

export interface EvidenceQuestionLink {
  evidenceId: string;
  questionId: string;
  similarity: number;
  evidenceText: string;
  questionText: string;
}

export interface UseEvidenceLinkingResult {
  // Evidence operations
  getLinkedQuestions: (evidenceId: string) => SimilarityResult[];
  getSimilarEvidence: (questionId: string) => SimilarityResult[];
  
  // Question operations
  getLinkedEvidence: (questionId: string) => SimilarityResult[];
  getSimilarQuestions: (evidenceId: string) => SimilarityResult[];
  
  // Linking operations
  createLink: (evidenceId: string, questionId: string) => void;
  removeLink: (evidenceId: string, questionId: string) => void;
  
  // Bulk operations
  refreshAllLinks: () => Promise<void>;
  clearAllLinks: () => void;
  
  // State
  isLoading: boolean;
  linkCount: number;
}

export const useEvidenceLinking = (): UseEvidenceLinkingResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [linkCount, setLinkCount] = useState(0);
  const { evidence } = useEvidence();
  const { questions } = useRiskAssessmentQuestions('hipaa');
  const { toast } = useToast();

  // Initialize embeddings when evidence or questions change
  useEffect(() => {
    if (evidence.length > 0 || questions.length > 0) {
      refreshAllLinks();
    }
  }, [evidence.length, questions.length]);

  /**
   * Get questions linked to a specific evidence item
   */
  const getLinkedQuestions = useCallback((evidenceId: string): SimilarityResult[] => {
    const evidenceItem = evidence.find(e => e.id === evidenceId);
    if (!evidenceItem) return [];

    return embeddingService.findSimilar(
      evidenceItem.title + ' ' + (evidenceItem.description || ''),
      'question',
      5,
      0.3
    );
  }, [evidence]);

  /**
   * Get evidence linked to a specific question
   */
  const getLinkedEvidence = useCallback((questionId: string): SimilarityResult[] => {
    const question = questions.find(q => q.id === questionId);
    if (!question) return [];

    return embeddingService.findSimilar(
      question.question_text,
      'evidence',
      5,
      0.3
    );
  }, [questions]);

  /**
   * Get similar evidence for a question (broader search)
   */
  const getSimilarEvidence = useCallback((questionId: string): SimilarityResult[] => {
    const question = questions.find(q => q.id === questionId);
    if (!question) return [];

    return embeddingService.findSimilar(
      question.question_text,
      'evidence',
      10,
      0.2
    );
  }, [questions]);

  /**
   * Get similar questions for evidence (broader search)
   */
  const getSimilarQuestions = useCallback((evidenceId: string): SimilarityResult[] => {
    const evidenceItem = evidence.find(e => e.id === evidenceId);
    if (!evidenceItem) return [];

    return embeddingService.findSimilar(
      evidenceItem.title + ' ' + (evidenceItem.description || ''),
      'question',
      10,
      0.2
    );
  }, [evidence]);

  /**
   * Create a manual link between evidence and question
   */
  const createLink = useCallback((evidenceId: string, questionId: string) => {
    // In a real implementation, this would save to the database
    // For now, we'll just show a toast
    toast({
      title: "Link Created",
      description: "Evidence-question link has been created",
    });
  }, [toast]);

  /**
   * Remove a link between evidence and question
   */
  const removeLink = useCallback((evidenceId: string, questionId: string) => {
    // In a real implementation, this would remove from the database
    // For now, we'll just show a toast
    toast({
      title: "Link Removed",
      description: "Evidence-question link has been removed",
    });
  }, [toast]);

  /**
   * Refresh all embeddings and links
   */
  const refreshAllLinks = useCallback(async () => {
    setIsLoading(true);
    try {
      // Clear existing embeddings
      embeddingService.clearEmbeddings();

      // Add evidence embeddings
      evidence.forEach(item => {
        const text = `${item.title} ${item.description || ''} ${item.category || ''} ${(item.tags || []).join(' ')}`;
        embeddingService.addEmbedding(
          item.id,
          text,
          'evidence',
          {
            evidenceId: item.id,
            title: item.title,
            category: item.category,
            tags: item.tags
          }
        );
      });

      // Add question embeddings
      questions.forEach(question => {
        const text = `${question.question_text} ${question.citation || ''}`;
        embeddingService.addEmbedding(
          question.id,
          text,
          'question',
          {
            questionId: question.id,
            questionText: question.question_text,
            citation: question.citation
          }
        );
      });

      setLinkCount(embeddingService.getEmbeddingCount());
      
      toast({
        title: "Links Refreshed",
        description: `Updated ${embeddingService.getEmbeddingCount()} embeddings`,
      });
    } catch (error) {
      console.error('Error refreshing links:', error);
      toast({
        title: "Refresh Error",
        description: "Failed to refresh evidence-question links",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [evidence, questions, toast]);

  /**
   * Clear all links
   */
  const clearAllLinks = useCallback(() => {
    embeddingService.clearEmbeddings();
    setLinkCount(0);
    toast({
      title: "Links Cleared",
      description: "All evidence-question links have been cleared",
    });
  }, [toast]);

  return {
    getLinkedQuestions,
    getSimilarEvidence,
    getLinkedEvidence,
    getSimilarQuestions,
    createLink,
    removeLink,
    refreshAllLinks,
    clearAllLinks,
    isLoading,
    linkCount,
  };
};
