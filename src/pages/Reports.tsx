import { useState, useMemo } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Bell, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserMenu } from "@/components/UserMenu";
import { ReportsList } from "@/components/ReportsList";
import { ReportWizard } from "@/components/ReportWizard";
import { ReportViewer } from "@/components/ReportViewer";
import { ExecutiveSummary } from "@/components/ExecutiveSummary";
import { useReports } from "@/hooks/useReports";
import { useRiskAssessmentSessions } from "@/hooks/useRiskAssessmentSessions";
import { useUsers } from "@/hooks/useUsers";
import { useTasks } from "@/hooks/useTasks";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

export default function Reports() {
  const [showWizard, setShowWizard] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("repository");
  
  const { user, isAdmin } = useAuth();
  const { reports, loading: reportsLoading, createReport } = useReports();
  const { sessions, loading: sessionsLoading } = useRiskAssessmentSessions();
  const { users, loading: usersLoading } = useUsers();
  const { tasks, loading: tasksLoading } = useTasks();

  const loading = reportsLoading || sessionsLoading || usersLoading || tasksLoading;

  // Calculate analytics data based on user role
  const analyticsData = useMemo(() => {
    if (loading) return null;

    // Filter data based on user role
    const userSessions = isAdmin() ? sessions : sessions.filter(s => s.user_id === user?.id);
    const userTasks = isAdmin() ? tasks : tasks.filter(t => t.assigned_to === user?.id);
    const userReports = isAdmin() ? reports : reports.filter(r => r.generated_by === user?.id);

    // Calculate compliance metrics
    const completedSessions = userSessions.filter(s => s.status === 'completed');
    const averageScore = completedSessions.length > 0 
      ? Math.round(completedSessions.reduce((sum, s) => sum + (s.risk_score || 0), 0) / completedSessions.length)
      : 0;

    // Calculate category scores
    const categoryScores = {
      administrative: 0,
      physical: 0,
      technical: 0
    };

    // For now, we'll use a simplified calculation based on overall scores
    // In a real implementation, you'd calculate these from individual question responses
    if (completedSessions.length > 0) {
      const baseScore = averageScore;
      categoryScores.administrative = Math.max(0, baseScore - 10);
      categoryScores.physical = Math.max(0, baseScore - 15);
      categoryScores.technical = Math.max(0, baseScore + 5);
    }

    // Calculate trends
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

    // Generate key findings from actual data
    const keyRisks = [];
    const keyStrengths = [];

    // Add risks from low-scoring assessments
    const lowScoreSessions = completedSessions.filter(s => (s.risk_score || 0) < 70);
    lowScoreSessions.forEach(session => {
      keyRisks.push(`${session.assessment_title} - Low Score (${session.risk_score}%)`);
    });

    // Add risks from overdue tasks
    overdueTasks.forEach(task => {
      keyRisks.push(`Overdue Task: ${task.title}`);
    });

    // Add risks from critical tasks
    criticalTasks.forEach(task => {
      if (!overdueTasks.find(ot => ot.id === task.id)) {
        keyRisks.push(`Critical Task: ${task.title}`);
      }
    });

    // Add strengths from high-scoring assessments
    const highScoreSessions = completedSessions.filter(s => (s.risk_score || 0) >= 85);
    highScoreSessions.forEach(session => {
      keyStrengths.push(`${session.assessment_title} - High Score (${session.risk_score}%)`);
    });

    // Add completed tasks as strengths
    const completedTasks = userTasks.filter(t => t.status === 'completed');
    if (completedTasks.length > 0) {
      keyStrengths.push(`${completedTasks.length} Tasks Completed`);
    }

    // Default strengths if none found
    if (keyStrengths.length === 0) {
      keyStrengths.push("No completed assessments yet", "Start your first assessment to see strengths");
    }

    // Default risks if none found
    if (keyRisks.length === 0) {
      keyRisks.push("No immediate risks identified", "Continue monitoring compliance status");
    }

    return {
      averageScore,
      scoreTrend,
      categoryScores,
      totalSessions: userSessions.length,
      completedSessions: completedSessions.length,
      totalTasks: userTasks.length,
      completedTasks: completedTasks.length,
      overdueTasks: overdueTasks.length,
      criticalTasks: criticalTasks.length,
      totalReports: userReports.length,
      keyRisks: keyRisks.slice(0, 5), // Limit to 5 items
      keyStrengths: keyStrengths.slice(0, 5), // Limit to 5 items
      recentSessions: recentSessions.slice(0, 3) // Last 3 sessions for trends
    };
  }, [sessions, users, tasks, reports, loading, user, isAdmin]);

  const handleStartNewReport = () => {
    setShowWizard(true);
    setActiveTab("wizard");
  };

  const handleViewReport = (reportId: string) => {
    setSelectedReport(reportId);
    setActiveTab("viewer");
  };

  const handleWizardComplete = async (reportData: {
    title: string;
    type: string;
    content?: any;
  }) => {
    await createReport({
      title: reportData.title,
      report_type: reportData.type,
      content: reportData.content,
    });
    setShowWizard(false);
    setActiveTab("repository");
  };

  const selectedReportData = reports.find(r => r.id === selectedReport) ? {
    id: reports.find(r => r.id === selectedReport)!.id,
    name: reports.find(r => r.id === selectedReport)!.title,
    type: reports.find(r => r.id === selectedReport)!.report_type,
    createdOn: new Date(reports.find(r => r.id === selectedReport)!.created_at).toLocaleDateString(),
    createdBy: "System", // TODO: Look up actual user name
    status: reports.find(r => r.id === selectedReport)!.status === 'completed' ? 'Completed' : 
            reports.find(r => r.id === selectedReport)!.status === 'generating' ? 'In Progress' : 'Draft',
    score: analyticsData?.averageScore || 0,
    categories: analyticsData?.categoryScores || { administrative: 0, physical: 0, technical: 0 },
    keyRisks: analyticsData?.keyRisks || [],
    keyStrengths: analyticsData?.keyStrengths || []
  } : null;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-20 border-b bg-card/50 backdrop-blur-sm flex items-center justify-between px-8">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-accent rounded-lg p-2" />
              <div>
                <h1 className="text-2xl font-light tracking-tight">Automated Reports</h1>
                <p className="text-sm text-muted-foreground font-light">Generate audit-ready compliance reports</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={handleStartNewReport}
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                Generate New Report
              </Button>
              
              <Button variant="ghost" size="sm" className="relative rounded-full h-10 w-10 p-0">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
              </Button>
              
              <div className="pl-4 border-l border-border/50">
                <UserMenu />
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-8 overflow-auto bg-background">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="repository">Reports Repository</TabsTrigger>
                <TabsTrigger value="executive">Executive Summary</TabsTrigger>
                <TabsTrigger value="wizard" disabled={!showWizard}>Report Wizard</TabsTrigger>
                <TabsTrigger value="viewer" disabled={!selectedReport}>Report Viewer</TabsTrigger>
              </TabsList>

              <TabsContent value="repository" className="mt-8">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : (
                  <ReportsList 
                    reports={reports.map(report => ({
                      id: report.id,
                      name: report.title,
                      type: report.report_type,
                      createdOn: new Date(report.created_at).toLocaleDateString(),
                      createdBy: "System", // TODO: Look up actual user name
                      status: report.status === 'completed' ? 'Completed' : 
                              report.status === 'generating' ? 'In Progress' : 'Draft',
                      score: analyticsData?.averageScore || 0,
                    }))} 
                    onViewReport={handleViewReport}
                  />
                )}
              </TabsContent>

              <TabsContent value="executive" className="mt-8">
                <ExecutiveSummary 
                  score={analyticsData?.averageScore || 0}
                  categoryScores={analyticsData?.categoryScores}
                  keyRisks={analyticsData?.keyRisks}
                  keyStrengths={analyticsData?.keyStrengths}
                  scoreTrend={analyticsData?.scoreTrend}
                />
              </TabsContent>

              <TabsContent value="wizard" className="mt-8">
                {showWizard && (
                  <ReportWizard onComplete={handleWizardComplete} />
                )}
              </TabsContent>

              <TabsContent value="viewer" className="mt-8">
                {selectedReportData && (
                  <ReportViewer report={selectedReportData} />
                )}
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}