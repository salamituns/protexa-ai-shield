import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface UserProfile {
  id: string;
  user_id: string;
  full_name?: string;
  organization_name?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
  email?: string;
  role?: string;
  last_sign_in_at?: string;
}

export const useUsers = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await callFunction('users', 'GET');
      setUsers(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: {
    email: string;
    full_name: string;
    role: 'admin' | 'compliance_officer' | 'staff' | 'auditor';
    organization_name?: string;
    phone?: string;
  }) => {
    try {
      const newUser = await callFunction('users', 'POST', userData);
      setUsers(prev => [newUser, ...prev]);
      toast({
        title: "Success",
        description: "User invitation sent successfully",
      });
      return newUser;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create user",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateUser = async (userId: string, updates: {
    full_name?: string;
    organization_name?: string;
    phone?: string;
    role?: 'admin' | 'compliance_officer' | 'staff' | 'auditor';
  }) => {
    try {
      const updatedUser = await callFunction('users', 'PATCH', updates, { id: userId });
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, ...updatedUser } : user
      ));
      toast({
        title: "Success",
        description: "User updated successfully",
      });
      return updatedUser;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update user",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getCurrentUser = async () => {
    try {
      return await callFunction('users/me', 'GET');
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch current user",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    getCurrentUser,
  };
};