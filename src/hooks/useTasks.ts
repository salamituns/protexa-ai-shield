import { useState, useEffect } from 'react';
import { useSupabaseFunction } from './useSupabaseFunction';
import { useToast } from '@/hooks/use-toast';

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    email: string;
    full_name?: string;
  };
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high' | 'critical';
  due_date?: string;
  assigned_to?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  comments?: TaskComment[];
}

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const { callFunction } = useSupabaseFunction();
  const { toast } = useToast();

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await callFunction('tasks');
      setTasks(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch tasks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (taskData: Partial<Task>) => {
    try {
      const newTask = await callFunction('tasks', 'POST', taskData);
      setTasks(prev => [newTask, ...prev]);
      toast({
        title: "Success",
        description: "Task created successfully",
      });
      return newTask;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create task",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const updatedTask = await callFunction(`tasks/${taskId}`, 'PATCH', updates);
      setTasks(prev => prev.map(task => 
        task.id === taskId ? updatedTask : task
      ));
      toast({
        title: "Success",
        description: "Task updated successfully",
      });
      return updatedTask;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update task",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await callFunction(`tasks/${taskId}`, 'DELETE');
      setTasks(prev => prev.filter(task => task.id !== taskId));
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete task",
        variant: "destructive",
      });
      throw error;
    }
  };

  const fetchTaskComments = async (taskId: string) => {
    try {
      const comments = await callFunction(`tasks/${taskId}/comments`);
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, comments } : task
      ));
      return comments;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch comments",
        variant: "destructive",
      });
      throw error;
    }
  };

  const addTaskComment = async (taskId: string, content: string) => {
    try {
      const newComment = await callFunction(`tasks/${taskId}/comments`, 'POST', { content });
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, comments: [...(task.comments || []), newComment] }
          : task
      ));
      toast({
        title: "Success",
        description: "Comment added successfully",
      });
      return newComment;
    } catch (error) {
      console.error('Error adding comment:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add comment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateTaskComment = async (taskId: string, commentId: string, content: string) => {
    try {
      const updatedComment = await callFunction(`tasks/${taskId}/comments/${commentId}`, 'PATCH', { content });
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { 
              ...task, 
              comments: task.comments?.map(comment => 
                comment.id === commentId ? updatedComment : comment
              ) || []
            }
          : task
      ));
      toast({
        title: "Success",
        description: "Comment updated successfully",
      });
      return updatedComment;
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update comment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteTaskComment = async (taskId: string, commentId: string) => {
    try {
      await callFunction(`tasks/${taskId}/comments/${commentId}`, 'DELETE');
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { 
              ...task, 
              comments: task.comments?.filter(comment => comment.id !== commentId) || []
            }
          : task
      ));
      toast({
        title: "Success",
        description: "Comment deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete comment",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return {
    tasks,
    loading,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    fetchTaskComments,
    addTaskComment,
    updateTaskComment,
    deleteTaskComment,
  };
};