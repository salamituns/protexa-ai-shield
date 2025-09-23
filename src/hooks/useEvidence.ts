import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface Evidence {
  id: string;
  title: string;
  description?: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  tags?: string[];
  category?: string;
  uploaded_by?: string;
  task_id?: string;
  created_at: string;
  updated_at: string;
}

export const useEvidence = () => {
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchEvidence = async (filters?: { task_id?: string; category?: string; tag?: string }) => {
    setLoading(true);
    try {
      const data = await callFunction('evidence', 'GET', undefined, filters);
      setEvidence(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch evidence",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createEvidence = async (evidenceData: Partial<Evidence>) => {
    try {
      console.log('useEvidence: Creating evidence with data:', evidenceData);
      const newEvidence = await callFunction('evidence', 'POST', evidenceData);
      console.log('useEvidence: Received new evidence from API:', newEvidence);
      
      setEvidence(prev => {
        console.log('useEvidence: Previous evidence state:', prev);
        const updated = [newEvidence, ...prev];
        console.log('useEvidence: Updated evidence state:', updated);
        return updated;
      });
      
      toast({
        title: "Success",
        description: "Evidence uploaded successfully",
      });
      return newEvidence;
    } catch (error) {
      console.error('useEvidence: Error creating evidence:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload evidence",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateEvidence = async (evidenceId: string, updates: Partial<Evidence>) => {
    try {
      const updatedEvidence = await callFunction(`evidence/${evidenceId}`, 'PATCH', updates);
      setEvidence(prev => prev.map(item => 
        item.id === evidenceId ? updatedEvidence : item
      ));
      toast({
        title: "Success",
        description: "Evidence updated successfully",
      });
      return updatedEvidence;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update evidence",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteEvidence = async (evidenceId: string) => {
    try {
      await callFunction(`evidence/${evidenceId}`, 'DELETE');
      setEvidence(prev => prev.filter(item => item.id !== evidenceId));
      toast({
        title: "Success",
        description: "Evidence deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete evidence",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchEvidence();
  }, []);

  return {
    evidence,
    loading,
    fetchEvidence,
    createEvidence,
    updateEvidence,
    deleteEvidence,
  };
};