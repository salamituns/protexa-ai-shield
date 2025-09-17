import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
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
  Paperclip
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

// Types
type TaskStatus = 'not-started' | 'in-progress' | 'completed' | 'overdue';
type TaskPriority = 'high' | 'medium' | 'low';
type TaskModule = 'risk-assessment' | 'evidence' | 'audit-logs' | 'reports' | 'general';

interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedToRole: string;
  priority: TaskPriority;
  dueDate: Date;
  status: TaskStatus;
  module: TaskModule;
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Mock data
const mockTasks: Task[] = [
  {
    id: "1",
    title: "Complete Q4 Risk Assessment",
    description: "Conduct comprehensive risk assessment for all systems and processes",
    assignedTo: "Sarah Johnson",
    assignedToRole: "Compliance Officer",
    priority: "high",
    dueDate: new Date("2024-01-15"),
    status: "in-progress",
    module: "risk-assessment",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-10")
  },
  {
    id: "2",
    title: "Update Privacy Policies",
    description: "Review and update all privacy policies to ensure HIPAA compliance",
    assignedTo: "Mike Chen",
    assignedToRole: "Legal Counsel",
    priority: "high",
    dueDate: new Date("2024-01-12"),
    status: "overdue",
    module: "general",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-08")
  },
  {
    id: "3",
    title: "Organize Evidence Documentation",
    description: "Compile and organize all evidence files for upcoming audit",
    assignedTo: "Emily Davis",
    assignedToRole: "Data Manager",
    priority: "medium",
    dueDate: new Date("2024-01-20"),
    status: "not-started",
    module: "evidence",
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05")
  },
  {
    id: "4",
    title: "Generate Monthly Compliance Report",
    description: "Create comprehensive compliance report with metrics and findings",
    assignedTo: "John Smith",
    assignedToRole: "Analyst",
    priority: "medium",
    dueDate: new Date("2024-01-25"),
    status: "completed",
    module: "reports",
    createdAt: new Date("2024-01-03"),
    updatedAt: new Date("2024-01-11")
  },
  {
    id: "5",
    title: "Security Audit Preparation",
    description: "Prepare all necessary documentation for external security audit",
    assignedTo: "Alex Rodriguez",
    assignedToRole: "Security Officer",
    priority: "high",
    dueDate: new Date("2024-01-18"),
    status: "in-progress",
    module: "audit-logs",
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-09")
  }
];

const priorityConfig = {
  high: { label: "High", color: "bg-red-100 text-red-800", icon: AlertTriangle },
  medium: { label: "Medium", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  low: { label: "Low", color: "bg-green-100 text-green-800", icon: Target }
};

const statusConfig = {
  'not-started': { label: "Not Started", color: "bg-gray-100 text-gray-800" },
  'in-progress': { label: "In Progress", color: "bg-blue-100 text-blue-800" },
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
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterModule, setFilterModule] = useState<string>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    assignedToRole: '',
    priority: 'medium' as TaskPriority,
    dueDate: new Date(),
    module: 'general' as TaskModule
  });

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const overdueTasks = tasks.filter(task => task.status === 'overdue').length;
  const upcomingDeadlines = tasks.filter(task => {
    const daysUntilDue = Math.ceil((task.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilDue <= 7 && daysUntilDue >= 0 && task.status !== 'completed';
  }).length;
  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    const matchesModule = filterModule === 'all' || task.module === filterModule;
    
    return matchesSearch && matchesPriority && matchesStatus && matchesModule;
  });

  const handleCreateTask = () => {
    const task: Task = {
      id: Date.now().toString(),
      ...newTask,
      status: 'not-started',
      attachments: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setTasks([...tasks, task]);
    setNewTask({
      title: '',
      description: '',
      assignedTo: '',
      assignedToRole: '',
      priority: 'medium',
      dueDate: new Date(),
      module: 'general'
    });
    setIsCreateTaskOpen(false);
  };

  const getTaskRowClass = (task: Task) => {
    if (task.status === 'overdue') return 'bg-red-50 border-red-200';
    if (task.status === 'completed') return 'bg-green-50 border-green-200';
    
    const daysUntilDue = Math.ceil((task.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue <= 2 && daysUntilDue >= 0) return 'bg-yellow-50 border-yellow-200';
    
    return '';
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <header className="h-20 border-b bg-card/50 backdrop-blur-sm flex items-center justify-between px-8">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-accent rounded-lg p-2" />
              <div>
                <h1 className="text-2xl font-light tracking-tight">Tasks & Deadlines</h1>
                <p className="text-sm text-muted-foreground font-light">Stay on top of compliance activities, assignments, and key deadlines.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="relative rounded-full h-10 w-10 p-0">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
              </Button>
              
              <div className="flex items-center gap-3 pl-4 border-l border-border/50">
                <Avatar className="h-9 w-9 ring-2 ring-border">
                  <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                    JD
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <div className="text-sm font-medium">John Doe</div>
                  <div className="text-xs text-muted-foreground font-light">Compliance Officer</div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-8 space-y-8 overflow-auto bg-background">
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
                    <SelectItem value="not-started">Not Started</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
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
                          <Label htmlFor="assignedTo">Assigned To</Label>
                          <Input
                            id="assignedTo"
                            value={newTask.assignedTo}
                            onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                            placeholder="Person name"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="assignedToRole">Role</Label>
                          <Input
                            id="assignedToRole"
                            value={newTask.assignedToRole}
                            onChange={(e) => setNewTask({ ...newTask, assignedToRole: e.target.value })}
                            placeholder="Job title/role"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label>Priority</Label>
                          <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value as TaskPriority })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="low">Low</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Due Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left font-normal">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {format(newTask.dueDate, "PPP")}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={newTask.dueDate}
                                onSelect={(date) => date && setNewTask({ ...newTask, dueDate: date })}
                                initialFocus
                                className="pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        <div>
                          <Label>Module</Label>
                          <Select value={newTask.module} onValueChange={(value) => setNewTask({ ...newTask, module: value as TaskModule })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="risk-assessment">Risk Assessment</SelectItem>
                              <SelectItem value="evidence">Evidence</SelectItem>
                              <SelectItem value="audit-logs">Audit Logs</SelectItem>
                              <SelectItem value="reports">Reports</SelectItem>
                              <SelectItem value="general">General</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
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
                        const ModuleIcon = moduleConfig[task.module].icon;
                        
                        return (
                          <TableRow 
                            key={task.id} 
                            className={cn("cursor-pointer hover:bg-muted/50", getTaskRowClass(task))}
                            onClick={() => setSelectedTask(task)}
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
                                <div className="font-medium">{task.assignedTo}</div>
                                <div className="text-sm text-muted-foreground">{task.assignedToRole}</div>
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
                                {format(task.dueDate, "MMM dd, yyyy")}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={statusConfig[task.status].color}>
                                {statusConfig[task.status].label}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <ModuleIcon className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{moduleConfig[task.module].label}</span>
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
              <Card>
                <CardHeader>
                  <CardTitle>Calendar View</CardTitle>
                  <CardDescription>Tasks plotted by due date</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <CalendarViewIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">Calendar View</h3>
                    <p className="text-muted-foreground">Calendar integration coming soon</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>

      {/* Task Detail Sheet */}
      <Sheet open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px]">
          {selectedTask && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedTask.title}</SheetTitle>
                <SheetDescription>
                  Task details and management
                </SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 space-y-6">
                <div>
                  <Label className="text-sm font-medium">Description</Label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedTask.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Assigned To</Label>
                    <div className="mt-1">
                      <div className="font-medium">{selectedTask.assignedTo}</div>
                      <div className="text-sm text-muted-foreground">{selectedTask.assignedToRole}</div>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Priority</Label>
                    <div className="mt-1">
                      <Badge className={priorityConfig[selectedTask.priority].color}>
                        {priorityConfig[selectedTask.priority].label}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Due Date</Label>
                    <div className="mt-1 font-medium">
                      {format(selectedTask.dueDate, "MMMM dd, yyyy")}
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Status</Label>
                    <div className="mt-1">
                      <Badge className={statusConfig[selectedTask.status].color}>
                        {statusConfig[selectedTask.status].label}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Module</Label>
                  <div className="mt-1 flex items-center gap-2">
                    {(() => {
                      const ModuleIcon = moduleConfig[selectedTask.module].icon;
                      return <ModuleIcon className="h-4 w-4 text-muted-foreground" />;
                    })()}
                    <span>{moduleConfig[selectedTask.module].label}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Attachments</Label>
                  <div className="mt-2 p-4 border-2 border-dashed border-muted rounded-lg text-center">
                    <Paperclip className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No attachments yet</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      Add Attachment
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Comments</Label>
                  <div className="mt-2 space-y-2">
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">JD</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">John Doe</span>
                        <span className="text-xs text-muted-foreground">2 hours ago</span>
                      </div>
                      <p className="text-sm">Started working on this task. Will have initial draft ready by tomorrow.</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <Input placeholder="Add a comment..." className="flex-1" />
                      <Button size="sm">Post</Button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" className="flex-1">
                    Edit Task
                  </Button>
                  <Button variant="outline" className="flex-1">
                    Mark Complete
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </SidebarProvider>
  );
}