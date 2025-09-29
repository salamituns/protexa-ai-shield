import { useState, useCallback } from 'react';
import { ocrService, FileProcessingResult } from '@/services/ocrService';
import { useToast } from '@/hooks/use-toast';

export interface UseOCRResult {
  processFile: (file: File) => Promise<FileProcessingResult>;
  isProcessing: boolean;
  progress: number;
  lastResult: FileProcessingResult | null;
  isFileSupported: (file: File) => boolean;
  getSupportedFileTypes: () => string[];
}

export const useOCR = (): UseOCRResult => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastResult, setLastResult] = useState<FileProcessingResult | null>(null);
  const { toast } = useToast();

  const processFile = useCallback(async (file: File): Promise<FileProcessingResult> => {
    if (!ocrService.isFileTypeSupported(file)) {
      const errorResult: FileProcessingResult = {
        success: false,
        text: '',
        error: 'File type not supported for OCR processing',
        processingTime: 0,
        fileType: file.type,
      };
      setLastResult(errorResult);
      return errorResult;
    }

    setIsProcessing(true);
    setProgress(0);
    setLastResult(null);

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const result = await ocrService.processFile(file);
      
      clearInterval(progressInterval);
      setProgress(100);
      setLastResult(result);

      if (result.success) {
        toast({
          title: "Text Extraction Complete",
          description: `Extracted ${result.metadata?.wordCount || 0} words from ${file.name}`,
        });
      } else {
        toast({
          title: "Text Extraction Failed",
          description: result.error || "Could not extract text from file",
          variant: "destructive",
        });
      }

      return result;
    } catch (error) {
      const errorResult: FileProcessingResult = {
        success: false,
        text: '',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        processingTime: 0,
        fileType: file.type,
      };
      
      setLastResult(errorResult);
      setProgress(0);
      
      toast({
        title: "OCR Processing Error",
        description: errorResult.error,
        variant: "destructive",
      });

      return errorResult;
    } finally {
      setIsProcessing(false);
      // Reset progress after a delay
      setTimeout(() => setProgress(0), 1000);
    }
  }, [toast]);

  const isFileSupported = useCallback((file: File): boolean => {
    return ocrService.isFileTypeSupported(file);
  }, []);

  const getSupportedFileTypes = useCallback((): string[] => {
    return ocrService.getSupportedFileTypes();
  }, []);

  return {
    processFile,
    isProcessing,
    progress,
    lastResult,
    isFileSupported,
    getSupportedFileTypes,
  };
};
