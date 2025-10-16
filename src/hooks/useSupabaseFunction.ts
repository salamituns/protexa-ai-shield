import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export const useSupabaseFunction = () => {
  const { session } = useAuth();

  const callFunction = useCallback(async (
    functionName: string,
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
    body?: unknown,
    params?: Record<string, string>
  ) => {
    if (!session?.access_token) {
      throw new Error('No valid session');
    }

    let url = `https://pwpbeljwjzqzeeqjyndi.supabase.co/functions/v1/${functionName}`;
    
    if (params) {
      const searchParams = new URLSearchParams(params);
      url += `?${searchParams.toString()}`;
    }

    const response = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'API request failed');
    }

    return await response.json();
  }, [session]);

  return { callFunction };
};