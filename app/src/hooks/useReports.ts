import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface Report {
  id: string;
  title: string;
  report_type: string;
  status: 'draft' | 'generating' | 'completed' | 'failed';
  content?: any;
  file_url?: string;
  generated_by?: string;
  generated_at?: string;
  created_at: string;
  updated_at: string;
}

export const useReports = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await callFunction('reports', 'GET');
      setReports(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch reports",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createReport = async (reportData: {
    title: string;
    report_type: string;
    content?: any;
  }) => {
    try {
      const newReport = await callFunction('reports', 'POST', reportData);
      setReports(prev => [newReport, ...prev]);
      toast({
        title: "Success",
        description: "Report created successfully",
      });
      return newReport;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create report",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateReport = async (reportId: string, updates: Partial<Report>) => {
    try {
      const updatedReport = await callFunction('reports', 'PATCH', updates, { id: reportId });
      setReports(prev => prev.map(report => 
        report.id === reportId ? { ...report, ...updatedReport } : report
      ));
      return updatedReport;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update report",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getReport = async (reportId: string) => {
    try {
      return await callFunction('reports', 'GET', undefined, { id: reportId });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch report",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return {
    reports,
    loading,
    fetchReports,
    createReport,
    updateReport,
    getReport,
  };
};