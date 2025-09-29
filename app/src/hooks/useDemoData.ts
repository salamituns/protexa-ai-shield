import { useState } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface DemoDataSummary {
  success: boolean;
  created?: {
    users: number;
    tasks: number;
    evidence: number;
    reports: number;
    assessments: number;
  };
  demo_users?: Array<{
    id: string;
    email: string;
    role: string;
  }>;
  error?: string;
}

export const useDemoData = () => {
  const [loading, setLoading] = useState(false);
  const [lastSeedResult, setLastSeedResult] = useState<DemoDataSummary | null>(null);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const seedDemoData = async (clearExisting: boolean = false) => {
    setLoading(true);
    try {
      const result = await callFunction('seed-demo-data', 'POST', {
        clear_existing: clearExisting
      });
      
      setLastSeedResult(result);
      
      if (result.success) {
        toast({
          title: "Demo Data Created",
          description: `Successfully created demo data with ${result.created?.users || 0} users, ${result.created?.tasks || 0} tasks, and more`,
        });
      } else {
        throw new Error(result.error || 'Failed to seed demo data');
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to seed demo data';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      setLastSeedResult({
        success: false,
        error: errorMessage
      });
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearDemoData = async () => {
    return seedDemoData(true);
  };

  return {
    loading,
    lastSeedResult,
    seedDemoData,
    clearDemoData,
  };
};