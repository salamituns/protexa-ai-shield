import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useRiskAssessments } from "@/hooks/useRiskAssessments";
import { useRiskAssessmentQuestions } from "@/hooks/useRiskAssessmentQuestions";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AssessmentStepper } from "@/components/AssessmentStepper";
import { QuestionCard } from "@/components/QuestionCard";
import { ScoringPanel } from "@/components/ScoringPanel";
import { AssessmentResults } from "@/components/AssessmentResults";
import { PastAssessments } from "@/components/PastAssessments";
import { 
  Play, 
  Clock, 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Plus,
  Bell,
  FileText,
  Lock,
  Users
} from "lucide-react";

export default function RiskAssessments() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { assessments, loading, createAssessment, updateAssessment, getAssessment } = useRiskAssessments();
  const { questions, loading: questionsLoading } = useRiskAssessmentQuestions('hipaa');
  const [activeTab, setActiveTab] = useState('new');
  const [currentAssessment, setCurrentAssessment] = useState<typeof assessments[0] | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, any>>({});

  // Calculate real stats from assessments data
  const stats = useMemo(() => {
    if (!assessments?.length) {
      return { averageScore: 0, lastAssessmentDays: null, completedCount: 0 };
    }

    const completedAssessments = assessments.filter(a => a.status === 'completed');
    const averageScore = completedAssessments.length > 0 
      ? Math.round(completedAssessments.reduce((sum, a) => sum + (a.risk_score || 0), 0) / completedAssessments.length)
      : 0;

    // Find most recent completed assessment
    const lastCompleted = completedAssessments
      .sort((a, b) => new Date(b.completed_at || '').getTime() - new Date(a.completed_at || '').getTime())[0];

    const lastAssessmentDays = lastCompleted?.completed_at 
      ? Math.floor((Date.now() - new Date(lastCompleted.completed_at).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return {
      averageScore,
      lastAssessmentDays,
      completedCount: completedAssessments.length
    };
  }, [assessments]);

  const startNewAssessment = async () => {
    try {
      const newAssessment = await createAssessment({
        title: `HIPAA Risk Assessment ${new Date().getFullYear()}`,
        assessment_type: 'hipaa',
        status: 'in_progress'
      });
      setCurrentAssessment(newAssessment);
      setCurrentQuestionIndex(0);
      setAssessmentAnswers({});
      setActiveTab('assessment');
      setShowResults(false);
    } catch (error) {
      console.error('Error creating assessment:', error);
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

  const goToNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Complete the assessment
      completeAssessment();
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSaveAndExit = async () => {
    if (currentAssessment && Object.keys(assessmentAnswers).length > 0) {
      try {
        await updateAssessment(currentAssessment.id, {
          answers: assessmentAnswers,
          status: 'in_progress'
        });
        toast({
          title: "Progress Saved",
          description: "Your assessment progress has been saved. You can resume later.",
        });
        navigate('/');
      } catch (error) {
        console.error('Error saving assessment:', error);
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

  const completeAssessment = async () => {
    if (currentAssessment) {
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

        const completedAssessment = await updateAssessment(currentAssessment.id, {
          answers: assessmentAnswers,
          status: 'completed',
          risk_score: riskScore,
          risk_level: riskLevel,
          completed_at: new Date().toISOString()
        });
        setCurrentAssessment(completedAssessment);
        setShowResults(true);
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
          <TabsTrigger value="assessment" disabled={!currentAssessment && !loading}>Assessment</TabsTrigger>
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
                <div className="text-2xl font-bold">{assessments?.length || 0}</div>
                <p className="text-xs text-muted-foreground">Conducted assessments</p>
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
          ) : currentAssessment && !showResults && questions.length > 0 ? (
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
          ) : currentAssessment && showResults ? (
            <div className="text-center space-y-4">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-medium">Assessment Complete</h3>
                <p className="text-sm text-muted-foreground">Your assessment has been completed successfully</p>
              </div>
              <Button onClick={startNewAssessment}>Start New Assessment</Button>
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
          ) : assessments.length > 0 ? (
            <div className="space-y-4">
              {assessments.map((assessment, index) => (
                <Card key={assessment.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="font-medium">{assessment.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {assessment.status === 'completed' 
                            ? `Completed on ${new Date(assessment.completed_at || assessment.updated_at).toLocaleDateString()}`
                            : `Created on ${new Date(assessment.created_at).toLocaleDateString()}`
                          }
                        </div>
                        {assessment.risk_score && (
                          <div className="text-sm text-muted-foreground">
                            Score: {assessment.risk_score}% | Risk Level: {assessment.risk_level || 'Unknown'}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {assessment.status === 'completed' && (
                          <Badge className="bg-success/10 text-success">Completed</Badge>
                        )}
                        {assessment.status === 'in_progress' && (
                          <Badge className="bg-accent/10 text-accent">In Progress</Badge>
                        )}
                        {assessment.status === 'draft' && (
                          <Badge variant="secondary">Draft</Badge>
                        )}
                        {assessment.status === 'approved' && (
                          <Badge className="bg-blue-100 text-blue-800">Approved</Badge>
                        )}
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