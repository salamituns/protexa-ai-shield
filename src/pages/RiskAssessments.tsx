import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRiskAssessments } from "@/hooks/useRiskAssessments";
import { useRiskAssessmentSessions } from "@/hooks/useRiskAssessmentSessions";
import { useRiskAssessmentQuestions } from "@/hooks/useRiskAssessmentQuestions";
import { useAIService } from "@/hooks/useAIService";
import { useTasks } from "@/hooks/useTasks";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssessmentStepper } from "@/components/AssessmentStepper";
import { QuestionCard } from "@/components/QuestionCard";
import { AIGapAnalysis } from "@/components/AIGapAnalysis";
import { 
  Play, 
  Clock, 
  Shield, 
  Plus,
  FileText,
  Lock,
  Users,
  RotateCcw,
  Sparkles
} from "lucide-react";

export default function RiskAssessments() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { assessments, loading: assessmentsLoading, createAssessment } = useRiskAssessments();
  const { 
    sessions, 
    loading: sessionsLoading,
    createSession,
    updateSession,
    saveSessionResponses,
    loadSessionResponses
  } = useRiskAssessmentSessions();
  const { questions, loading: questionsLoading } = useRiskAssessmentQuestions('hipaa');
  const { analyzeGaps, generateTasksFromGaps, loading: aiLoading } = useAIService();
  const { createTask } = useTasks();
  const [activeTab, setActiveTab] = useState('new');
  const [currentSession, setCurrentSession] = useState<typeof sessions[0] | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, any>>({});
  const [gapAnalysis, setGapAnalysis] = useState<any>(null);
  const [loadingGapAnalysis, setLoadingGapAnalysis] = useState(false);

  const loading = assessmentsLoading || sessionsLoading;

  // Calculate real stats from completed sessions
  const stats = useMemo(() => {
    if (!sessions?.length) {
      return { averageScore: 0, lastAssessmentDays: null, completedCount: 0 };
    }

    const completedSessions = sessions.filter(s => s.status === 'completed');
    const averageScore = completedSessions.length > 0 
      ? Math.round(completedSessions.reduce((sum, s) => sum + (s.risk_score || 0), 0) / completedSessions.length)
      : 0;

    // Find most recent completed session
    const lastCompleted = completedSessions
      .sort((a, b) => new Date(b.completed_at || '').getTime() - new Date(a.completed_at || '').getTime())[0];

    const lastAssessmentDays = lastCompleted?.completed_at 
      ? Math.floor((Date.now() - new Date(lastCompleted.completed_at).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return {
      averageScore,
      lastAssessmentDays,
      completedCount: completedSessions.length
    };
  }, [sessions]);

  const inProgressSessions = sessions?.filter(s => s.status === 'in_progress') || [];

  const startNewAssessment = async () => {
    try {
      // First create an assessment record
      const newAssessment = await createAssessment({
        title: `HIPAA Risk Assessment ${new Date().getFullYear()}`,
        assessment_type: 'hipaa',
        status: 'draft'
      });
      
      // Then create a session for this assessment
      const newSession = await createSession(newAssessment.id);
      setCurrentSession(newSession);
      setCurrentQuestionIndex(0);
      setAssessmentAnswers({});
      setActiveTab('assessment');
      setShowResults(false);
    } catch (error) {
      console.error('Error creating assessment session:', error);
    }
  };

  const resumeSession = async (session: typeof sessions[0]) => {
    try {
      setCurrentSession(session);
      setCurrentQuestionIndex(session.current_question_index);
      
      // Load previous responses
      const savedResponses = await loadSessionResponses(session.id);
      setAssessmentAnswers(savedResponses);
      
      setActiveTab('assessment');
      setShowResults(false);
    } catch (error) {
      console.error('Error resuming session:', error);
    }
  };

  const handleQuestionAnswer = (questionId: string, answer: any) => {
    const newAnswers = {
      ...assessmentAnswers,
      [questionId]: {
        response: answer.response,
        notes: answer.notes,
        evidence: answer.evidence?.name || null,
        timestamp: new Date().toISOString()
      }
    };
    setAssessmentAnswers(newAnswers);
  };

  const goToNextQuestion = async () => {
    if (currentSession) {
      // Update session with current progress
      await updateSession(currentSession.id, {
        current_question_index: currentQuestionIndex + 1
      });
    }
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Complete the assessment
      completeAssessment();
    }
  };

  const goToPreviousQuestion = async () => {
    if (currentSession && currentQuestionIndex > 0) {
      // Update session with current progress
      await updateSession(currentSession.id, {
        current_question_index: currentQuestionIndex - 1
      });
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSaveAndExit = async () => {
    if (currentSession && Object.keys(assessmentAnswers).length > 0) {
      try {
        // Save responses to database
        await saveSessionResponses(currentSession.id, assessmentAnswers);
        
        // Update session progress
        await updateSession(currentSession.id, {
          current_question_index: currentQuestionIndex
        });
        
        toast({
          title: "Progress Saved",
          description: "Your assessment progress has been saved. You can resume later.",
        });
        navigate('/');
      } catch (error) {
        console.error('Error saving session:', error);
        toast({
          title: "Error",
          description: "Failed to save assessment progress.",
          variant: "destructive",
        });
      }
    } else {
      navigate('/');
    }
  };

  const performGapAnalysis = async () => {
    if (!questions || questions.length === 0) return;
    
    setLoadingGapAnalysis(true);
    try {
      const result = await analyzeGaps(assessmentAnswers, questions);
      if (result) {
        setGapAnalysis(result);
      }
    } catch (error) {
      console.error('Error performing gap analysis:', error);
      toast({
        title: "AI Analysis Error",
        description: "Failed to analyze compliance gaps. You can still view your assessment results.",
        variant: "destructive",
      });
    } finally {
      setLoadingGapAnalysis(false);
    }
  };

  const handleCreateTaskFromGap = async (gap: any) => {
    try {
      // Generate task from gap using AI
      const taskResult = await generateTasksFromGaps([gap]);
      if (taskResult && taskResult.tasks.length > 0) {
        const taskData = taskResult.tasks[0];
        
        // Create the task
        await createTask({
          title: taskData.title,
          description: taskData.description,
          priority: taskData.priority,
          status: 'pending',
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
          estimated_hours: taskData.estimated_hours,
          assessment_id: currentSession?.assessment_id,
          gap_id: gap.question_id
        });

        toast({
          title: "Task Created",
          description: "Remediation task has been created successfully.",
        });
      }
    } catch (error) {
      console.error('Error creating task from gap:', error);
      toast({
        title: "Error",
        description: "Failed to create task from gap.",
        variant: "destructive",
      });
    }
  };

  const completeAssessment = async () => {
    if (currentSession) {
      try {
        // Calculate risk score based on responses
        const totalQuestions = Object.keys(assessmentAnswers).length;
        const scoreSum = Object.values(assessmentAnswers).reduce((sum: number, answer: any) => {
          if (answer.response === 'yes') return sum + 100;
          if (answer.response === 'partial') return sum + 50;
          return sum + 0;
        }, 0);
        const riskScore = totalQuestions > 0 ? Math.round(scoreSum / totalQuestions) : 0;
        
        // Determine risk level
        let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'high';
        if (riskScore >= 80) riskLevel = 'low';
        else if (riskScore >= 60) riskLevel = 'medium';

        // Save final responses
        await saveSessionResponses(currentSession.id, assessmentAnswers);

        // Complete the session
        const completedSession = await updateSession(currentSession.id, {
          status: 'completed',
          risk_score: riskScore,
          risk_level: riskLevel,
          completed_at: new Date().toISOString()
        });
        setCurrentSession(completedSession);
        setShowResults(true);

        // Trigger AI gap analysis
        await performGapAnalysis();
      } catch (error) {
        console.error('Error completing assessment:', error);
        toast({
          title: "Error",
          description: "Failed to complete assessment.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Layout title="Risk Assessments" subtitle="Comprehensive HIPAA compliance evaluation and scoring">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="new">Overview</TabsTrigger>
          <TabsTrigger value="assessment" disabled={!currentSession && !loading}>Assessment</TabsTrigger>
          <TabsTrigger value="past">Past Assessments</TabsTrigger>
        </TabsList>

        <TabsContent value="new" className="space-y-6">
          {/* Assessment Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Assessments</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sessions?.length || 0}</div>
                <p className="text-xs text-muted-foreground">Total sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.averageScore}%</div>
                <p className="text-xs text-muted-foreground">Compliance rating</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Last Assessment</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.lastAssessmentDays !== null ? `${stats.lastAssessmentDays}d` : 'N/A'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stats.lastAssessmentDays !== null ? 'Days ago' : 'No completed assessments'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* In-Progress Assessments */}
          {inProgressSessions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RotateCcw className="h-5 w-5" />
                  Resume Assessment
                </CardTitle>
                <CardDescription>
                  Continue your incomplete assessments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {inProgressSessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">{session.assessment_title}</div>
                      <div className="text-sm text-muted-foreground">
                        Started {new Date(session.started_at).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Question {session.current_question_index + 1} of {questions.length}
                      </div>
                    </div>
                    <Button size="sm" onClick={() => resumeSession(session)}>
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Resume
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Assessment Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-all duration-200" onClick={startNewAssessment}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                    <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Administrative Safeguards</CardTitle>
                    <CardDescription>Policies and procedures</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">15 Questions</Badge>
                  <Button size="sm" variant="outline">
                    <Play className="h-3 w-3 mr-1" />
                    Start
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-all duration-200" onClick={startNewAssessment}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                    <Lock className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Physical Safeguards</CardTitle>
                    <CardDescription>Physical protection measures</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">12 Questions</Badge>
                  <Button size="sm" variant="outline">
                    <Play className="h-3 w-3 mr-1" />
                    Start
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-all duration-200" onClick={startNewAssessment}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                    <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Technical Safeguards</CardTitle>
                    <CardDescription>Technology controls</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">18 Questions</Badge>
                  <Button size="sm" variant="outline">
                    <Play className="h-3 w-3 mr-1" />
                    Start
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Start New Assessment
              </CardTitle>
              <CardDescription>
                Conduct a comprehensive HIPAA compliance assessment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={startNewAssessment} className="w-full">
                Begin Assessment
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assessment" className="space-y-6">
          {loading || questionsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : currentSession && !showResults && questions.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1">
                <AssessmentStepper 
                  currentStep={
                    currentQuestionIndex < 12 ? 0 : 
                    currentQuestionIndex < 20 ? 1 : 2
                  } 
                />
              </div>
              <div className="lg:col-span-2">
                <QuestionCard 
                  question={questions[currentQuestionIndex]?.question_text || ''}
                  reference={questions[currentQuestionIndex]?.citation || ''}
                  onAnswer={(answer) => handleQuestionAnswer(questions[currentQuestionIndex].id, answer)}
                  onNext={goToNextQuestion}
                  onPrevious={goToPreviousQuestion}
                  onSaveAndExit={handleSaveAndExit}
                  canGoNext={true}
                  canGoPrevious={currentQuestionIndex > 0}
                  questionNumber={currentQuestionIndex + 1}
                  totalQuestions={questions.length}
                  currentResponse={assessmentAnswers[questions[currentQuestionIndex]?.id]}
                  questionId={questions[currentQuestionIndex]?.id}
                  pastAnswers={assessmentAnswers}
                  evidence={[]} // TODO: Add evidence from evidence management
                  enableAISuggestions={true}
                />
              </div>
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {Math.round(((Object.keys(assessmentAnswers).length) / questions.length) * 100)}%
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {Object.keys(assessmentAnswers).length} of {questions.length} answered
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : currentSession && showResults ? (
            <div className="space-y-6">
              {/* Assessment Complete Header */}
              <div className="text-center space-y-4">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                <div>
                  <h3 className="text-lg font-medium">Assessment Complete</h3>
                  <p className="text-sm text-muted-foreground">Your assessment has been completed successfully</p>
                </div>
                <div className="flex items-center justify-center gap-4">
                  <Button onClick={startNewAssessment}>Start New Assessment</Button>
                  {!gapAnalysis && !loadingGapAnalysis && (
                    <Button 
                      variant="outline" 
                      onClick={performGapAnalysis}
                      className="gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      Analyze Gaps
                    </Button>
                  )}
                  {loadingGapAnalysis && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Sparkles className="h-4 w-4 animate-spin" />
                      Analyzing compliance gaps...
                    </div>
                  )}
                </div>
              </div>

              {/* AI Gap Analysis */}
              {gapAnalysis && (
                <AIGapAnalysis 
                  gaps={gapAnalysis.gaps || []} 
                  onCreateTask={handleCreateTaskFromGap}
                />
              )}

              {/* Assessment Summary */}
              {currentSession && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Assessment Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold text-primary">
                          {currentSession.risk_score || 0}%
                        </div>
                        <div className="text-sm text-muted-foreground">Risk Score</div>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold capitalize">
                          {currentSession.risk_level || 'Unknown'}
                        </div>
                        <div className="text-sm text-muted-foreground">Risk Level</div>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">
                          {Object.keys(assessmentAnswers).length}
                        </div>
                        <div className="text-sm text-muted-foreground">Questions Answered</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center space-y-2">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                  <h3 className="text-lg font-medium">No Active Assessment</h3>
                  <p className="text-sm text-muted-foreground">Start a new assessment from the Overview tab</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-6">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sessions.filter(s => s.status === 'completed').length > 0 ? (
            <div className="space-y-4">
              {sessions.filter(s => s.status === 'completed').map((session) => (
                <Card key={session.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="font-medium">{session.assessment_title}</div>
                        <div className="text-sm text-muted-foreground">
                          Completed on {new Date(session.completed_at || session.updated_at).toLocaleDateString()}
                        </div>
                        {session.risk_score && (
                          <div className="text-sm text-muted-foreground">
                            Score: {session.risk_score}% | Risk Level: {session.risk_level || 'Unknown'}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-success/10 text-success">Completed</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center space-y-2">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                  <h3 className="text-lg font-medium">No Past Assessments</h3>
                  <p className="text-sm text-muted-foreground">Start your first assessment to see it here</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </Layout>
  );
}