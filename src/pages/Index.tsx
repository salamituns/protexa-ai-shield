import { useState, useMemo, useEffect, useCallback } from "react";
import { ComplianceScore } from "@/components/ComplianceScore";
import { RiskCard, RiskLevel } from "@/components/RiskCard";
import { QuickActions } from "@/components/QuickActions";
import { RecentActivity } from "@/components/RecentActivity";
import { AIDashboardSnapshot } from "@/components/AIDashboardSnapshot";
import { AnomalyDetection } from "@/components/AnomalyDetection";
import { TrendAnalysis } from "@/components/TrendAnalysis";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useAIService } from "@/hooks/useAIService";
import { useRiskAssessmentSessions } from "@/hooks/useRiskAssessmentSessions";
import { useUsers } from "@/hooks/useUsers";
import { useTasks } from "@/hooks/useTasks";
import { useReports } from "@/hooks/useReports";
import { 
  Users, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Clock,
  TrendingUp,
  TrendingDown,
  Shield,
  Activity
} from "lucide-react";

const Index = () => {
  const { user, userRole, isAdmin } = useAuth();
  const { generateDashboardSnapshot } = useAIService();
  const { sessions, loading: sessionsLoading } = useRiskAssessmentSessions();
  const { users, loading: usersLoading } = useUsers();
  const { tasks, loading: tasksLoading } = useTasks();
  const { reports, loading: reportsLoading } = useReports();
  const [aiSnapshot, setAISnapshot] = useState(null);
  const [loadingSnapshot, setLoadingSnapshot] = useState(false);

  const loading = sessionsLoading || usersLoading || tasksLoading || reportsLoading;

  const refreshAISnapshot = useCallback(async () => {
    setLoadingSnapshot(true);
    const recentData = {
      totalSessions: sessions.length,
      completedSessions: sessions.filter(s => s.status === 'completed').length,
      overdueTasks: tasks.filter(t => 
        t.status !== 'completed' && 
        t.due_date && 
        new Date(t.due_date) < new Date()
      ).length,
      totalReports: reports.length,
      timestamp: new Date().toISOString(),
    };
    const result = await generateDashboardSnapshot(recentData);
    if (result) {
      setAISnapshot(result);
    }
    setLoadingSnapshot(false);
  }, [sessions, tasks, reports, generateDashboardSnapshot]);

  useEffect(() => {
    if (!user || loading) {
      return;
    }

    refreshAISnapshot();
  }, [user, loading, refreshAISnapshot]);

  // Calculate dashboard metrics based on user role
  const dashboardMetrics = useMemo(() => {
    if (loading) return null;

    // Filter data based on user role
    const userSessions = isAdmin() ? sessions : sessions.filter(s => s.user_id === user?.id);
    const userTasks = isAdmin() ? tasks : tasks.filter(t => t.assigned_to === user?.id);
    const userReports = isAdmin() ? reports : reports.filter(r => r.generated_by === user?.id);

    // Calculate compliance score
    const completedSessions = userSessions.filter(s => s.status === 'completed');
    const averageScore = completedSessions.length > 0 
      ? Math.round(completedSessions.reduce((sum, s) => sum + (s.risk_score || 0), 0) / completedSessions.length)
      : 0;

    // Calculate risk trends
    const recentSessions = completedSessions
      .sort((a, b) => new Date(b.completed_at || '').getTime() - new Date(a.completed_at || '').getTime())
      .slice(0, 2);
    
    const scoreTrend = recentSessions.length >= 2 
      ? (recentSessions[0].risk_score || 0) - (recentSessions[1].risk_score || 0)
      : 0;

    // Calculate task metrics
    const overdueTasks = userTasks.filter(t => 
      t.status !== 'completed' && 
      t.due_date && 
      new Date(t.due_date) < new Date()
    );
    
    const criticalTasks = userTasks.filter(t => t.priority === 'critical' && t.status !== 'completed');

    // Calculate risk items from tasks and sessions
    const riskItems: Array<{
      title: string;
      description: string;
      riskLevel: RiskLevel;
      dueDate: string;
      category: string;
      actionRequired: boolean;
    }> = [];

    // Add overdue tasks as risk items
    overdueTasks.forEach(task => {
      riskItems.push({
        title: task.title,
        description: task.description || 'Task requires attention',
        riskLevel: 'critical' as RiskLevel,
        dueDate: new Date(task.due_date!).toLocaleDateString(),
        category: 'Task',
        actionRequired: true
      });
    });

    // Add critical tasks as risk items
    criticalTasks.forEach(task => {
      if (!overdueTasks.find(ot => ot.id === task.id)) {
        riskItems.push({
          title: task.title,
          description: task.description || 'Critical priority task',
          riskLevel: 'high' as RiskLevel,
          dueDate: task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date',
          category: 'Task',
          actionRequired: true
        });
      }
    });

    // Add low-scoring assessments as risk items
    const lowScoreSessions = completedSessions.filter(s => (s.risk_score || 0) < 70);
    lowScoreSessions.forEach(session => {
      riskItems.push({
        title: `${session.assessment_title} - Low Score`,
        description: `Risk assessment scored ${session.risk_score}% - requires attention`,
        riskLevel: session.risk_score! < 50 ? 'critical' as RiskLevel : 'high' as RiskLevel,
        dueDate: new Date(session.completed_at || session.updated_at).toLocaleDateString(),
        category: 'Assessment',
        actionRequired: true
      });
    });

    // Add compliant items (high-scoring assessments)
    const highScoreSessions = completedSessions.filter(s => (s.risk_score || 0) >= 85);
    highScoreSessions.forEach(session => {
      riskItems.push({
        title: `${session.assessment_title} - Compliant`,
        description: `Assessment scored ${session.risk_score}% - good compliance`,
        riskLevel: 'compliant' as RiskLevel,
        dueDate: new Date(session.completed_at || session.updated_at).toLocaleDateString(),
        category: 'Assessment',
        actionRequired: false
      });
    });

    return {
      averageScore,
      scoreTrend,
      totalSessions: userSessions.length,
      completedSessions: completedSessions.length,
      inProgressSessions: userSessions.filter(s => s.status === 'in_progress').length,
      totalUsers: isAdmin() ? users.length : 1,
      totalTasks: userTasks.length,
      completedTasks: userTasks.filter(t => t.status === 'completed').length,
      overdueTasks: overdueTasks.length,
      criticalTasks: criticalTasks.length,
      totalReports: userReports.length,
      riskItems: riskItems.slice(0, 6) // Limit to 6 items for display
    };
  }, [sessions, users, tasks, reports, loading, user, isAdmin]);


  if (loading) {
    return (
      <Layout title="Dashboard" subtitle="HIPAA Compliance Overview">
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-64 w-full" />
            </div>
            <div>
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  const metrics = dashboardMetrics!;
  return (
    <Layout title="Dashboard" subtitle="HIPAA Compliance Overview">
      <div className="space-y-8">
        {/* Welcome Message */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.email?.split('@')[0] || 'User'}!
          </h1>
          <p className="text-muted-foreground">
            {isAdmin() ? 'Admin Dashboard - Overview of all users and compliance data' : 'Your personal compliance dashboard'}
          </p>
        </div>

        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.averageScore}%</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {metrics.scoreTrend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-success mr-1" />
                ) : metrics.scoreTrend < 0 ? (
                  <TrendingDown className="h-3 w-3 text-destructive mr-1" />
                ) : null}
                {metrics.scoreTrend > 0 ? `+${metrics.scoreTrend}%` : 
                 metrics.scoreTrend < 0 ? `${metrics.scoreTrend}%` : 'No change'} from last assessment
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assessments</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.completedSessions}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.inProgressSessions} in progress
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tasks</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.completedTasks}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.overdueTasks} overdue, {metrics.criticalTasks} critical
              </p>
            </CardContent>
          </Card>

          {isAdmin() && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  Total registered users
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ComplianceScore 
              score={metrics.averageScore} 
              trend={metrics.scoreTrend > 0 ? "up" : metrics.scoreTrend < 0 ? "down" : "stable"} 
              lastUpdated={metrics.completedSessions > 0 ? "Recently updated" : "No assessments yet"}
            />
          </div>
          <div>
            <QuickActions />
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AIDashboardSnapshot 
            snapshot={aiSnapshot}
            onRefresh={refreshAISnapshot}
            loading={loadingSnapshot}
          />
          <div>
            <h3 className="text-xl font-light tracking-tight text-foreground mb-4">
              What to Fix Next
            </h3>
            {metrics.overdueTasks > 0 || metrics.criticalTasks > 0 ? (
              <div className="space-y-3">
                {metrics.overdueTasks > 0 && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <h4 className="font-medium text-destructive text-sm">High Priority</h4>
                    <p className="text-sm mt-1">Address {metrics.overdueTasks} overdue tasks immediately</p>
                  </div>
                )}
                {metrics.criticalTasks > 0 && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <h4 className="font-medium text-amber-700 dark:text-amber-300 text-sm">Medium Priority</h4>
                    <p className="text-sm text-muted-foreground mt-1">Review {metrics.criticalTasks} critical tasks this week</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p className="text-sm">All priorities are up to date!</p>
              </div>
            )}
          </div>
        </div>

        {/* Advanced AI Analytics Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-light tracking-tight text-foreground">AI Analytics</h2>
              <p className="text-sm text-muted-foreground font-light mt-1">
                Advanced AI-powered insights and monitoring
              </p>
            </div>
            <Button variant="outline" size="sm" className="font-light">
              Configure
            </Button>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <AnomalyDetection 
              onAnomalyClick={(anomaly) => {
                console.log('Anomaly clicked:', anomaly);
                // Handle anomaly click - could open detailed view or take action
              }}
              autoRefresh={true}
              refreshInterval={5}
            />
            
            <TrendAnalysis 
              onTrendClick={(trend) => {
                console.log('Trend clicked:', trend);
                // Handle trend click - could open detailed analysis
              }}
              onInsightClick={(insight) => {
                console.log('Insight clicked:', insight);
                // Handle insight click - could show recommendations
              }}
              onPredictionClick={(prediction) => {
                console.log('Prediction clicked:', prediction);
                // Handle prediction click - could show forecast details
              }}
              autoRefresh={true}
              refreshInterval={10}
            />
          </div>
        </div>

        {/* Risk Issues Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-light tracking-tight text-foreground">Risk Assessment</h2>
              <p className="text-sm text-muted-foreground font-light mt-1">
                Items requiring attention to maintain compliance
              </p>
            </div>
            <Button variant="outline" size="sm" className="font-light">
              View All
            </Button>
          </div>
          
          {metrics.riskItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {metrics.riskItems.map((item, index) => (
                <RiskCard key={index} {...item} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center space-y-2">
                  <CheckCircle className="h-12 w-12 mx-auto text-success" />
                  <h3 className="text-lg font-medium">All Good!</h3>
                  <p className="text-sm text-muted-foreground">No risk items requiring attention</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Activity and Upcoming Deadlines */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <RecentActivity limit={10} showFilters={true} />
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-light tracking-tight text-foreground mb-4">Upcoming Deadlines</h3>
              <div className="space-y-4">
                {metrics.overdueTasks > 0 && (
                  <div className="p-6 rounded-xl bg-destructive/5 border border-destructive/20 hover:shadow-sm transition-all duration-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-sm text-destructive">Overdue Tasks</h4>
                        <p className="text-xs text-muted-foreground font-light mt-1">{metrics.overdueTasks} tasks need immediate attention</p>
                      </div>
                      <Badge variant="destructive" className="text-xs">Overdue</Badge>
                    </div>
                  </div>
                )}
                
                {metrics.criticalTasks > 0 && (
                  <div className="p-6 rounded-xl bg-warning/5 border border-warning/20 hover:shadow-sm transition-all duration-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-sm text-warning">Critical Tasks</h4>
                        <p className="text-xs text-muted-foreground font-light mt-1">{metrics.criticalTasks} high-priority tasks pending</p>
                      </div>
                      <Badge variant="outline" className="text-xs text-warning border-warning">Critical</Badge>
                    </div>
                  </div>
                )}

                {metrics.inProgressSessions > 0 && (
                  <div className="p-6 rounded-xl bg-card border border-border/50 hover:shadow-sm transition-all duration-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-sm">Incomplete Assessments</h4>
                        <p className="text-xs text-muted-foreground font-light mt-1">{metrics.inProgressSessions} assessments in progress</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">In Progress</Badge>
                    </div>
                  </div>
                )}

                {metrics.overdueTasks === 0 && metrics.criticalTasks === 0 && metrics.inProgressSessions === 0 && (
                  <div className="p-6 rounded-xl bg-card border border-border/50">
                    <div className="text-center space-y-2">
                      <CheckCircle className="h-8 w-8 mx-auto text-success" />
                      <h4 className="font-medium text-sm">All Caught Up!</h4>
                      <p className="text-xs text-muted-foreground">No urgent deadlines or pending items</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
