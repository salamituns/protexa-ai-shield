import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTasks, Task } from "@/hooks/useTasks";
import { useUsers, UserProfile } from "@/hooks/useUsers";
import { useAuth } from "@/hooks/useAuth";
import { CalendarView } from "@/components/CalendarView";
import { SimpleCalendar } from "@/components/SimpleCalendar";
import { Skeleton } from "@/components/ui/skeleton";
import { PriorityScoring } from "@/components/PriorityScoring";
import { TaskEnhancement } from "@/components/TaskEnhancement";
import { AITaskAssignment } from "@/components/AITaskAssignment";
import { usePriorityScoring } from "@/hooks/usePriorityScoring";
import { useTaskEnhancement } from "@/hooks/useTaskEnhancement";
import { useTaskAssignment } from "@/hooks/useTaskAssignment";
import { 
  CalendarIcon, 
  Download, 
  Plus,
  CheckSquare,
  Clock,
  AlertTriangle,
  Target,
  User,
  Calendar as CalendarViewIcon,
  List,
  Filter,
  Search,
  Bell,
  FileText,
  Shield,
  BarChart3,
  FolderOpen,
  Settings,
  Paperclip,
  Edit3,
  Save,
  Flag,
  Upload,
  Trash2,
  MessageSquare,
  X,
  Brain
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

// Types
type TaskPriority = 'high' | 'medium' | 'low' | 'critical';
type TaskModule = 'risk-assessment' | 'evidence' | 'audit-logs' | 'reports' | 'general';

const priorityConfig = {
  critical: { label: "Critical", color: "bg-red-200 text-red-900", icon: AlertTriangle },
  high: { label: "High", color: "bg-red-100 text-red-800", icon: AlertTriangle },
  medium: { label: "Medium", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  low: { label: "Low", color: "bg-green-100 text-green-800", icon: Target }
};

const statusConfig = {
  'pending': { label: "Pending", color: "bg-gray-100 text-gray-800" },
  'in_progress': { label: "In Progress", color: "bg-blue-100 text-blue-800" },
  'completed': { label: "Completed", color: "bg-green-100 text-green-800" },
  'overdue': { label: "Overdue", color: "bg-red-100 text-red-800" }
};

const moduleConfig = {
  'risk-assessment': { label: "Risk Assessment", icon: Shield },
  'evidence': { label: "Evidence", icon: FolderOpen },
  'audit-logs': { label: "Audit Logs", icon: FileText },
  'reports': { label: "Reports", icon: BarChart3 },
  'general': { label: "General", icon: Settings }
};

export default function Tasks() {
  const { 
    tasks, 
    loading, 
    createTask, 
    updateTask, 
    deleteTask, 
    fetchTaskComments, 
    addTaskComment, 
    updateTaskComment, 
    deleteTaskComment 
  } = useTasks();
  const { users } = useUsers();
  const { profile } = useAuth();
  const { calculateTaskPriority } = usePriorityScoring();
  const { enhanceTask } = useTaskEnhancement();
  const { analyzeTaskAssignments } = useTaskAssignment();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterModule, setFilterModule] = useState<string>('all');
  const [selectedTask, setSelectedTask] = useState<typeof tasks[0] | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    due_date: new Date().toISOString().split('T')[0]
  });
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editCommentContent, setEditCommentContent] = useState('');
  
  // Task editing states
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [editingTask, setEditingTask] = useState<Partial<Task>>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Attachments state
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  
  // Activity tracking state
  const [activities, setActivities] = useState<any[]>([]);
  
  // AI features state
  const [showAIFeatures, setShowAIFeatures] = useState(false);
  const [aiPriorityResult, setAiPriorityResult] = useState<any>(null);
  const [aiEnhancementResult, setAiEnhancementResult] = useState<any>(null);
  const [aiAssignmentSuggestions, setAiAssignmentSuggestions] = useState<any[]>([]);

  // Sync selectedTask with updated tasks array
  useEffect(() => {
    if (selectedTask) {
      const updatedTask = tasks.find(task => task.id === selectedTask.id);
      if (updatedTask) {
        setSelectedTask(updatedTask);
      }
    }
  }, [tasks, selectedTask?.id]);

  // Calculate statistics
  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter(task => task.status === 'completed').length || 0;
  const overdueTasks = tasks?.filter(task => task.status === 'overdue').length || 0;
  const upcomingDeadlines = tasks?.filter(task => {
    if (!task.due_date) return false;
    const daysUntilDue = Math.ceil((new Date(task.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilDue <= 7 && daysUntilDue >= 0 && task.status !== 'completed';
  }).length || 0;
  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Filter tasks
  const filteredTasks = tasks?.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    
    return matchesSearch && matchesPriority && matchesStatus;
  }) || [];

  const handleCreateTask = async () => {
    try {
      await createTask({
        ...newTask,
        status: 'pending'
      });
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        due_date: new Date().toISOString().split('T')[0]
      });
      setIsCreateTaskOpen(false);
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleStatusChange = async (taskId: string, status: string) => {
    try {
      await updateTask(taskId, { 
        status: status as any,
        ...(status === 'completed' ? { completed_at: new Date().toISOString() } : {})
      });
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleAddComment = async () => {
    if (!selectedTask || !newComment.trim()) return;
    
    try {
      console.log('Adding comment to task:', selectedTask.id, 'Comment:', newComment.trim());
      const newCommentData = await addTaskComment(selectedTask.id, newComment.trim());
      console.log('Comment added successfully:', newCommentData);
      
      addActivity('commented', 'Added a comment');
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleEditComment = (commentId: string, currentContent: string) => {
    setEditingComment(commentId);
    setEditCommentContent(currentContent);
  };

  const handleUpdateComment = async () => {
    if (!selectedTask || !editingComment || !editCommentContent.trim()) return;
    
    try {
      await updateTaskComment(selectedTask.id, editingComment, editCommentContent.trim());
      setEditingComment(null);
      setEditCommentContent('');
    } catch (error) {
      console.error('Error updating comment:', error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!selectedTask) return;
    
    try {
      await deleteTaskComment(selectedTask.id, commentId);
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  // Task editing functions
  const handleEditTask = () => {
    if (!selectedTask) return;
    
    // Ensure all required properties are defined with safe defaults
    setEditingTask({
      ...selectedTask,
      description: selectedTask.description || '',
      assigned_to: selectedTask.assigned_to || '',
      priority: selectedTask.priority || 'medium',
      status: selectedTask.status || 'pending',
      due_date: selectedTask.due_date || ''
    });
    setIsEditingTask(true);
    
    // Initialize selectedDate for calendar picker
    if (selectedTask.due_date) {
      setSelectedDate(new Date(selectedTask.due_date));
    } else {
      setSelectedDate(undefined);
    }
  };

  const handleSaveTask = async () => {
    if (!selectedTask || !editingTask) return;
    
    setIsUpdating(true);
    try {
      console.log('Saving task with data:', editingTask);
      
      // Track changes before updating
      const changes = [];
      if (editingTask.description !== selectedTask.description) {
        changes.push({ field: 'description', old: selectedTask.description, new: editingTask.description });
      }
      if (editingTask.assigned_to !== selectedTask.assigned_to) {
        changes.push({ field: 'assigned_to', old: selectedTask.assigned_to, new: editingTask.assigned_to });
      }
      if (editingTask.priority !== selectedTask.priority) {
        changes.push({ field: 'priority', old: selectedTask.priority, new: editingTask.priority });
      }
      if (editingTask.status !== selectedTask.status) {
        changes.push({ field: 'status', old: selectedTask.status, new: editingTask.status });
      }
      if (editingTask.due_date !== selectedTask.due_date) {
        changes.push({ field: 'due_date', old: selectedTask.due_date, new: editingTask.due_date });
      }

      const updatedTask = await updateTask(selectedTask.id, editingTask);
      console.log('Task updated successfully:', updatedTask);
      
      setSelectedTask({ ...selectedTask, ...editingTask });
      setIsEditingTask(false);
      setEditingTask({});

      // Add activity for each change
      changes.forEach(change => {
        addActivity('updated', `Updated ${change.field}`, change.field, change.old, change.new);
      });
    } catch (error) {
      console.error('Error updating task:', error);
      // Error is already handled by the useTasks hook with toast
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingTask(false);
    setEditingTask({});
  };

  const handleMarkComplete = async () => {
    if (!selectedTask) return;
    
    setIsUpdating(true);
    try {
      console.log('Marking task as complete:', selectedTask.id);
      
      const updateData: Partial<Task> = { 
        status: 'completed' as const,
        completed_at: new Date().toISOString()
      };
      
      console.log('Update data:', updateData);
      
      const updatedTask = await updateTask(selectedTask.id, updateData);
      console.log('Task marked complete successfully:', updatedTask);
      
      setSelectedTask({ ...selectedTask, status: 'completed', completed_at: new Date().toISOString() });
      addActivity('completed', 'Marked task as completed');
    } catch (error) {
      console.error('Error marking task complete:', error);
      // Error is already handled by the useTasks hook with toast
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    try {
      await deleteTask(selectedTask.id);
      setSelectedTask(null);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // File upload functions
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedTask) return;

    setUploadingFile(true);
    try {
      // For now, we'll simulate file upload
      // In a real implementation, you'd upload to Supabase Storage
      const mockAttachment = {
        id: Date.now().toString(),
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
        url: URL.createObjectURL(file) // Temporary URL for demo
      };
      
      setAttachments(prev => [...prev, mockAttachment]);
      addActivity('attachment_added', `Added attachment: ${file.name}`);
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDeleteAttachment = (attachmentId: string) => {
    setAttachments(prev => prev.filter(att => att.id !== attachmentId));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Activity tracking functions
  const addActivity = (action: string, details: string, field?: string, oldValue?: string, newValue?: string) => {
    const activity = {
      id: crypto.randomUUID(),
      action,
      details,
      field,
      oldValue,
      newValue,
      timestamp: new Date().toISOString(),
      user: profile?.full_name || profile?.user_id || 'Current User'
    };
    setActivities(prev => [activity, ...prev]);
  };

  // AI feature handlers
  const handleAIPriorityAccepted = (priorityResult: any) => {
    setNewTask(prev => ({
      ...prev,
      priority: priorityResult.priority
    }));
    setAiPriorityResult(priorityResult);
  };

  const handleAIEnhancementAccepted = (enhancementResult: any) => {
    setNewTask(prev => ({
      ...prev,
      description: enhancementResult.enhancedDescription
    }));
    setAiEnhancementResult(enhancementResult);
  };

  const handleAIAssignmentAccepted = (assignment: any) => {
    setNewTask(prev => ({
      ...prev,
      assigned_to: assignment.userId
    }));
  };

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'created': return <Plus className="h-3 w-3" />;
      case 'updated': return <Edit3 className="h-3 w-3" />;
      case 'completed': return <CheckSquare className="h-3 w-3" />;
      case 'assigned': return <User className="h-3 w-3" />;
      case 'commented': return <MessageSquare className="h-3 w-3" />;
      case 'attachment_added': return <Upload className="h-3 w-3" />;
      default: return <Settings className="h-3 w-3" />;
    }
  };

  const getActivityColor = (action: string) => {
    switch (action) {
      case 'created': return 'text-green-600';
      case 'updated': return 'text-blue-600';
      case 'completed': return 'text-green-600';
      case 'assigned': return 'text-purple-600';
      case 'commented': return 'text-orange-600';
      case 'attachment_added': return 'text-indigo-600';
      default: return 'text-gray-600';
    }
  };

  const handleTaskSelect = async (task: typeof tasks[0]) => {
    console.log('Selecting task:', task.id, 'Current comments:', task.comments);
    setSelectedTask(task);
    
    // Fetch comments if not already loaded
    if (!task.comments || task.comments.length === 0) {
      try {
        console.log('Fetching comments for task:', task.id);
        await fetchTaskComments(task.id);
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    }
    
    // Initialize with sample activities for demo
    setActivities([
      {
        id: crypto.randomUUID(),
        action: 'created',
        details: 'Task created',
        timestamp: task.created_at,
        user: 'System'
      },
      {
        id: crypto.randomUUID(),
        action: 'assigned',
        details: 'Task assigned',
        field: 'assigned_to',
        oldValue: 'Unassigned',
        newValue: task.assigned_to || 'Unassigned',
        timestamp: task.created_at,
        user: 'System'
      }
    ]);
  };

  const getTaskRowClass = (task: typeof tasks[0]) => {
    if (task.status === 'overdue') return 'bg-red-50 border-red-200';
    if (task.status === 'completed') return 'bg-green-50 border-green-200';
    
    if (task.due_date) {
      const daysUntilDue = Math.ceil((new Date(task.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      if (daysUntilDue <= 2 && daysUntilDue >= 0) return 'bg-yellow-50 border-yellow-200';
    }
    
    return '';
  };

  return (
    <Layout title="Tasks & Deadlines" subtitle="Stay on top of compliance activities, assignments, and key deadlines">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Overall Progress
          </CardTitle>
          <CardDescription>Task completion status across all modules</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Completed: {completedTasks} / {totalTasks} tasks</span>
              <span>{completionPercentage.toFixed(0)}%</span>
            </div>
            <Progress value={completionPercentage} className="w-full" />
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTasks}</div>
            <p className="text-xs text-muted-foreground">Active assignments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
            <CheckSquare className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
            <p className="text-xs text-muted-foreground">Successfully finished</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueTasks}</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Deadlines</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{upcomingDeadlines}</div>
            <p className="text-xs text-muted-foreground">Due within 7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>

          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterModule} onValueChange={setFilterModule}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Module" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modules</SelectItem>
              <SelectItem value="risk-assessment">Risk Assessment</SelectItem>
              <SelectItem value="evidence">Evidence</SelectItem>
              <SelectItem value="audit-logs">Audit Logs</SelectItem>
              <SelectItem value="reports">Reports</SelectItem>
              <SelectItem value="general">General</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 items-center">
          <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'list' | 'calendar')}>
            <TabsList>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                List
              </TabsTrigger>
              <TabsTrigger value="calendar" className="flex items-center gap-2">
                <CalendarViewIcon className="h-4 w-4" />
                Calendar
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>

          <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogDescription>
                  Add a new task to track compliance activities and deadlines.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Task Title</Label>
                  <Input
                    id="title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="Enter task title"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Describe the task requirements"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="due_date">Due Date</Label>
                    <Input
                      id="due_date"
                      type="date"
                      value={newTask.due_date}
                      onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label>Priority</Label>
                    <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value as TaskPriority })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* AI Features Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">AI-Powered Features</Label>
                    <p className="text-sm text-muted-foreground">
                      Get AI suggestions for priority, assignment, and task enhancement
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAIFeatures(!showAIFeatures)}
                    className="gap-2"
                  >
                    <Brain className="h-4 w-4" />
                    {showAIFeatures ? 'Hide AI' : 'Show AI'}
                  </Button>
                </div>

                {/* AI Features */}
                {showAIFeatures && (
                  <div className="space-y-4 border-t pt-4">
                    {/* Priority Scoring */}
                    <PriorityScoring
                      taskData={{
                        title: newTask.title,
                        description: newTask.description,
                        module: 'general',
                        dueDate: newTask.due_date,
                        priority: newTask.priority
                      }}
                      onPriorityAccepted={handleAIPriorityAccepted}
                    />

                    {/* Task Enhancement */}
                    <TaskEnhancement
                      taskData={{
                        title: newTask.title,
                        description: newTask.description,
                        module: 'general',
                        priority: newTask.priority
                      }}
                      onEnhancementAccepted={handleAIEnhancementAccepted}
                    />

                    {/* AI Task Assignment */}
                    <AITaskAssignment
                      taskData={{
                        title: newTask.title,
                        description: newTask.description,
                        module: 'general',
                        priority: newTask.priority,
                        dueDate: newTask.due_date
                      }}
                      onAssignmentAccepted={handleAIAssignmentAccepted}
                    />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateTaskOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateTask}>
                  Create Task
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Task Content */}
      {viewMode === 'list' ? (
        <Card>
          <CardHeader>
            <CardTitle>Task List</CardTitle>
            <CardDescription>
              {filteredTasks.length} of {totalTasks} tasks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Module</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => {
                  const PriorityIcon = priorityConfig[task.priority].icon;
                  
                  return (
                    <TableRow 
                      key={task.id} 
                      className={cn("cursor-pointer hover:bg-muted/50", getTaskRowClass(task))}
                      onClick={() => handleTaskSelect(task)}
                    >
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{task.title}</div>
                          <div className="text-sm text-muted-foreground truncate max-w-sm">
                            {task.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">
                            {task.assigned_to ? 
                              users.find(u => u.user_id === task.assigned_to)?.full_name || 
                              users.find(u => u.user_id === task.assigned_to)?.email || 'Unknown User' : 'Unassigned'
                            }
                          </div>
                          <div className="text-sm text-muted-foreground">Staff</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={priorityConfig[task.priority].color}>
                          <PriorityIcon className="w-3 h-3 mr-1" />
                          {priorityConfig[task.priority].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {task.due_date ? format(new Date(task.due_date), "MMM dd, yyyy") : 'No due date'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusConfig[task.status].color}>
                          {statusConfig[task.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">General</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            
            {filteredTasks.length === 0 && (
              <div className="text-center py-8">
                <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No tasks found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or create a new task.</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <SimpleCalendar
          tasks={filteredTasks}
          onTaskSelect={handleTaskSelect}
        />
      )}

      {/* Task Detail Sheet */}
      <Sheet open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          {selectedTask && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedTask.title}</SheetTitle>
                <SheetDescription>
                  Task details and management
                </SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 space-y-6">
                {/* Description */}
                <div>
                  <Label className="text-sm font-medium">Description</Label>
                  {isEditingTask ? (
                    <Textarea
                      value={editingTask.description || ''}
                      onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                      className="mt-1 min-h-[100px]"
                      placeholder="Enter task description..."
                    />
                  ) : (
                    <div 
                      className="mt-1 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={handleEditTask}
                      title="Click to edit"
                    >
                      <p className="text-sm text-muted-foreground">{selectedTask.description || 'No description provided'}</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Assigned To */}
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <Label className="text-sm font-medium">Assigned To</Label>
                      {!isEditingTask && (
                        <Edit3 className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    {isEditingTask ? (
                      <Select
                        value={editingTask.assigned_to || 'unassigned'}
                        onValueChange={(value) => setEditingTask({ ...editingTask, assigned_to: value === 'unassigned' ? null : value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select assignee" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {users && users.length > 0 ? users.map((user) => (
                            <SelectItem key={user.id} value={user.user_id}>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-4 w-4">
                                  <AvatarFallback className="text-xs">
                                    {user.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                                  </AvatarFallback>
                                </Avatar>
                                {user.full_name || user.email}
                              </div>
                            </SelectItem>
                          )) : (
                            <SelectItem value="no-users" disabled>No users available</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div 
                        className="mt-1 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={handleEditTask}
                        title="Click to edit"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                               {selectedTask.assigned_to ? 
                                users.find(u => u.user_id === selectedTask.assigned_to)?.full_name?.charAt(0) || 
                                users.find(u => u.user_id === selectedTask.assigned_to)?.email?.charAt(0) || 'U' : 'U'
                               }
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">
                               {selectedTask.assigned_to ? 
                                users.find(u => u.user_id === selectedTask.assigned_to)?.full_name || 
                                users.find(u => u.user_id === selectedTask.assigned_to)?.email || 'Unknown User' : 'Unassigned'
                               }
                            </div>
                            <div className="text-sm text-muted-foreground">Staff</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Priority */}
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <Label className="text-sm font-medium">Priority</Label>
                      {!isEditingTask && (
                        <Edit3 className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    {isEditingTask ? (
                      <Select
                        value={editingTask.priority || 'medium'}
                        onValueChange={(value) => setEditingTask({ ...editingTask, priority: value as TaskPriority })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div 
                        className="mt-1 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={handleEditTask}
                        title="Click to edit"
                      >
                        <Badge className={priorityConfig[selectedTask.priority].color}>
                          {priorityConfig[selectedTask.priority].label}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Due Date */}
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <Label className="text-sm font-medium">Due Date</Label>
                      {!isEditingTask && (
                        <Edit3 className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    {isEditingTask ? (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full mt-1 justify-start text-left font-normal",
                              !editingTask.due_date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {editingTask.due_date ? format(new Date(editingTask.due_date), "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={(date) => {
                              setSelectedDate(date);
                              setEditingTask({ ...editingTask, due_date: date?.toISOString().split('T')[0] });
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <div 
                        className="mt-1 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors font-medium"
                        onClick={handleEditTask}
                        title="Click to edit"
                      >
                        {selectedTask.due_date ? format(new Date(selectedTask.due_date), "MMMM dd, yyyy") : 'No due date set'}
                      </div>
                    )}
                  </div>
                  
                  {/* Status */}
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <Label className="text-sm font-medium">Status</Label>
                      {!isEditingTask && (
                        <Edit3 className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    {isEditingTask ? (
                      <Select
                        value={editingTask.status || 'pending'}
                        onValueChange={(value) => setEditingTask({ ...editingTask, status: value as any })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div 
                        className="mt-1 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={handleEditTask}
                        title="Click to edit"
                      >
                        <Badge className={statusConfig[selectedTask.status].color}>
                          {statusConfig[selectedTask.status].label}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Module</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span>General Task</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Attachments</Label>
                  <div className="mt-2 space-y-2">
                    {attachments.length > 0 ? (
                      <div className="space-y-2">
                        {attachments.map((attachment) => (
                          <div key={attachment.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                            <div className="flex items-center gap-3">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="text-sm font-medium">{attachment.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {formatFileSize(attachment.size)} • {format(new Date(attachment.uploadedAt), "MMM dd, yyyy")}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(attachment.url, '_blank')}
                                className="h-8 w-8 p-0"
                                title="Download"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteAttachment(attachment.id)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                title="Delete"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 border-2 border-dashed border-muted rounded-lg text-center">
                        <Paperclip className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No attachments yet</p>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <input
                        type="file"
                        id="file-upload"
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff"
                        disabled={uploadingFile}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById('file-upload')?.click()}
                        disabled={uploadingFile}
                        className="flex-1"
                      >
                        {uploadingFile ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-900 mr-2"></div>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="h-3 w-3 mr-2" />
                            Add Attachment
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Activity History */}
                <div>
                  <Label className="text-sm font-medium">Activity History</Label>
                  <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                    {activities.length > 0 ? (
                      activities.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3 p-2 bg-muted/50 rounded-lg">
                          <div className={`mt-0.5 ${getActivityColor(activity.action)}`}>
                            {getActivityIcon(activity.action)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm">
                              <span className="font-medium">{activity.user}</span> {activity.details}
                              {activity.field && activity.oldValue && activity.newValue && (
                                <span className="text-muted-foreground">
                                  {' '}({activity.field}: {activity.oldValue} → {activity.newValue})
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(activity.timestamp), "MMM dd, yyyy 'at' h:mm a")}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-muted-foreground">
                        <p className="text-sm">No activity yet</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Comments</Label>
                  <div className="mt-2 space-y-2">
                    {(() => {
                      console.log('Rendering comments for task:', selectedTask.id, 'Comments:', selectedTask.comments);
                      return null;
                    })()}
                    {selectedTask.comments && selectedTask.comments.length > 0 ? (
                      selectedTask.comments.map((comment) => (
                        <div key={comment.id} className="p-3 bg-muted rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {comment.user?.full_name?.charAt(0) || comment.user?.email?.charAt(0) || 'U'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium">
                                {comment.user?.full_name || comment.user?.email || 'Unknown User'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(comment.created_at), "MMM dd, yyyy 'at' h:mm a")}
                                {comment.updated_at && comment.updated_at !== comment.created_at && (
                                  <span className="ml-1 text-xs text-blue-600">(edited)</span>
                                )}
                              </span>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditComment(comment.id, comment.content)}
                                className="h-6 w-6 p-0 hover:bg-blue-50"
                                title="Edit comment"
                              >
                                <Edit3 className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteComment(comment.id)}
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                title="Delete comment"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          {editingComment === comment.id ? (
                            <div className="space-y-2">
                              <Textarea
                                value={editCommentContent}
                                onChange={(e) => setEditCommentContent(e.target.value)}
                                className="min-h-[60px]"
                              />
                              <div className="flex gap-2">
                                <Button size="sm" onClick={handleUpdateComment}>
                                  <Save className="h-3 w-3 mr-1" />
                                  Save
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={() => {
                                    setEditingComment(null);
                                    setEditCommentContent('');
                                  }}
                                >
                                  <X className="h-3 w-3 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm">{comment.content}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-muted-foreground">
                        <p className="text-sm">No comments yet</p>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="flex-1 min-h-[60px]"
                      />
                      <Button 
                        size="sm" 
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                      >
                        Post
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-background border-t pt-4 mt-6">
                  <div className="flex gap-2">
                  {isEditingTask ? (
                    <>
                      <Button onClick={handleSaveTask} className="flex-1" disabled={isUpdating}>
                        {isUpdating ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4 mr-2" />
                            Save Changes
                          </>
                        )}
                      </Button>
                      <Button variant="outline" onClick={handleCancelEdit} className="flex-1" disabled={isUpdating}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" onClick={handleEditTask} className="flex-1" disabled={isUpdating}>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit Task
                      </Button>
                      {selectedTask.status !== 'completed' && (
                        <Button variant="outline" onClick={handleMarkComplete} className="flex-1" disabled={isUpdating}>
                          {isUpdating ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mr-2"></div>
                              Updating...
                            </>
                          ) : (
                            <>
                              <CheckSquare className="h-4 w-4 mr-2" />
                              Mark Complete
                            </>
                          )}
                        </Button>
                      )}
                      <Button variant="outline" onClick={handleDeleteTask} className="text-red-600 hover:text-red-700" disabled={isUpdating}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Layout>
  );
}