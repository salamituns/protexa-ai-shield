import React, { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, Clock, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Task {
  id: string;
  title: string;
  description?: string;
  due_date?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
  assigned_to?: string;
  created_by?: string;
  completed_at?: string;
}

interface CalendarViewProps {
  tasks: Task[];
  onTaskSelect: (task: Task) => void;
}

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-800', icon: Clock },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: Clock },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-800', icon: AlertCircle }
};

const priorityConfig = {
  low: { label: 'Low', color: 'bg-gray-500', dotColor: 'bg-gray-400' },
  medium: { label: 'Medium', color: 'bg-yellow-500', dotColor: 'bg-yellow-400' },
  high: { label: 'High', color: 'bg-orange-500', dotColor: 'bg-orange-400' },
  critical: { label: 'Critical', color: 'bg-red-500', dotColor: 'bg-red-400' }
};

export function CalendarView({ tasks, onTaskSelect }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [error, setError] = useState<string | null>(null);

  // Error boundary for calendar rendering
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Calendar View</h3>
            <p className="text-sm text-muted-foreground">Tasks plotted by due date</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8 text-muted-foreground">
              <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Error loading calendar: {error}</p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setError(null)}
                className="mt-2"
              >
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tasks || !Array.isArray(tasks)) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Calendar View</h3>
            <p className="text-sm text-muted-foreground">Tasks plotted by due date</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8 text-muted-foreground">
              <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No tasks available</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    const grouped: { [key: string]: Task[] } = {};
    
    tasks.forEach(task => {
      if (task.due_date) {
        const date = new Date(task.due_date).toDateString();
        if (!grouped[date]) {
          grouped[date] = [];
        }
        grouped[date].push(task);
      }
    });
    
    return grouped;
  }, [tasks]);

  // Get tasks for a specific date
  const getTasksForDate = (date: Date) => {
    const dateString = date.toDateString();
    return tasksByDate[dateString] || [];
  };

  // Custom tile content for calendar - only show task indicators, not the date number
  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const dayTasks = getTasksForDate(date);
      
      return (
        <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-0.5">
          {dayTasks.slice(0, 3).map((task, index) => (
            <div
              key={`${task.id}-${index}`}
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                priorityConfig[task.priority].dotColor
              )}
              title={`${task.title} (${task.priority})`}
            />
          ))}
          {dayTasks.length > 3 && (
            <div className="h-1.5 w-1.5 rounded-full bg-gray-400" title={`+${dayTasks.length - 3} more`} />
          )}
        </div>
      );
    }
    return null;
  };

  // Get tasks for selected date
  const selectedDateTasks = getTasksForDate(selectedDate);

  // Navigation functions
  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setCurrentMonth(newMonth);
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
  };


  try {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Calendar View</h3>
            <p className="text-sm text-muted-foreground">Tasks plotted by due date</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('prev')}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="px-3 py-1 text-sm font-medium">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('next')}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
            >
              Today
            </Button>
          </div>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="react-calendar-wrapper">
                <Calendar
                  value={selectedDate}
                  onChange={(value) => setSelectedDate(value as Date)}
                  tileContent={tileContent}
                  className="w-full border-0"
                  activeStartDate={currentMonth}
                  onActiveStartDateChange={({ activeStartDate }) => {
                    if (activeStartDate) {
                      setCurrentMonth(activeStartDate);
                    }
                  }}
                  showNeighboringMonth={false}
                  next2Label={null}
                  prev2Label={null}
                  nextLabel={null}
                  prevLabel={null}
                  navigationLabel={() => null}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Selected Date Tasks */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDateTasks.length > 0 ? (
                <div className="space-y-3">
                  {selectedDateTasks.map((task) => {
                    const statusInfo = statusConfig[task.status];
                    const priorityInfo = priorityConfig[task.priority];
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <div
                        key={task.id}
                        className="p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors group"
                        onClick={() => onTaskSelect(task)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-sm line-clamp-1 group-hover:text-blue-600">
                            {task.title}
                          </h4>
                          <div className="flex items-center gap-1">
                            <div className={cn(
                              "h-2 w-2 rounded-full",
                              priorityInfo.dotColor
                            )} />
                            <Badge 
                              variant="secondary" 
                              className={cn("text-xs", statusInfo.color)}
                            >
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusInfo.label}
                            </Badge>
                          </div>
                        </div>
                        {task.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            Task
                          </span>
                          <span className={cn(
                            "text-xs font-medium px-2 py-1 rounded-full",
                            priorityInfo.color,
                            "text-white"
                          )}>
                            {priorityInfo.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No tasks due on this date</p>
                  <p className="text-xs mt-1">Click on a date with task indicators to view tasks</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Priority Legend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Priority Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(priorityConfig).map(([priority, config]) => (
                <div key={priority} className="flex items-center gap-2">
                  <div className={cn("h-3 w-3 rounded-full", config.dotColor)} />
                  <span className="text-xs capitalize">{config.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Status Legend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Status Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(statusConfig).map(([status, config]) => {
                const Icon = config.icon;
                return (
                  <div key={status} className="flex items-center gap-2">
                    <Icon className="h-3 w-3" />
                    <span className="text-xs capitalize">{config.label}</span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

    </div>
    );
  } catch (err) {
    console.error('Calendar rendering error:', err);
    setError(err instanceof Error ? err.message : 'Unknown error');
    return null;
  }
}
