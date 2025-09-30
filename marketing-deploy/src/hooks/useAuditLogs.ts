import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface AuditLog {
  id: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  user_id?: string;
  user_email?: string;
  ip_address?: string;
  user_agent?: string;
  details?: any;
  timestamp: string;
}

export const useAuditLogs = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchLogs = async (filters?: {
    action?: string;
    resource_type?: string;
    user_id?: string;
    start_date?: string;
    end_date?: string;
    limit?: string;
  }) => {
    setLoading(true);
    try {
      const data = await callFunction('audit-logs', 'GET', undefined, filters);
      setLogs(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch audit logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createLog = async (logData: {
    action: string;
    resource_type?: string;
    resource_id?: string;
    details?: any;
  }) => {
    try {
      const newLog = await callFunction('audit-logs', 'POST', logData);
      setLogs(prev => [newLog, ...prev]);
      return newLog;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create audit log",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return {
    logs,
    loading,
    fetchLogs,
    createLog,
  };
};