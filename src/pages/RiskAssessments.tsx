import { useState } from "react";
import { useRiskAssessments } from "@/hooks/useRiskAssessments";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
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
  const { assessments, loading, createAssessment, updateAssessment, getAssessment } = useRiskAssessments();
  const [activeTab, setActiveTab] = useState('new');
  const [currentAssessment, setCurrentAssessment] = useState<typeof assessments[0] | null>(null);
  const [showResults, setShowResults] = useState(false);

  const startNewAssessment = async () => {
    try {
      const newAssessment = await createAssessment({
        title: `HIPAA Risk Assessment ${new Date().getFullYear()}`,
        assessment_type: 'hipaa',
        status: 'in_progress'
      });
      setCurrentAssessment(newAssessment);
      setActiveTab('assessment');
      setShowResults(false);
    } catch (error) {
      console.error('Error creating assessment:', error);
    }
  };

  const completeAssessment = async (answers: any) => {
    if (currentAssessment) {
      try {
        const completedAssessment = await updateAssessment(currentAssessment.id, {
          answers,
          status: 'completed'
        });
        setCurrentAssessment(completedAssessment);
        setShowResults(true);
      } catch (error) {
        console.error('Error completing assessment:', error);
      }
    }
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
                <h1 className="text-2xl font-light tracking-tight">Risk Assessments</h1>
                <p className="text-sm text-muted-foreground font-light">Comprehensive HIPAA compliance evaluation and scoring</p>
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
                      <div className="text-2xl font-bold">85%</div>
                      <p className="text-xs text-muted-foreground">Compliance rating</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Last Assessment</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">30d</div>
                      <p className="text-xs text-muted-foreground">Days ago</p>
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
                {loading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                ) : currentAssessment && !showResults ? (
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1">
                      <AssessmentStepper currentStep={1} />
                    </div>
                    <div className="lg:col-span-2">
                      <QuestionCard 
                        question="Does your organization have a designated HIPAA Security Officer?"
                        reference="164.308(a)(2)"
                        onAnswer={(answers) => completeAssessment(answers)}
                      />
                    </div>
                    <div className="lg:col-span-1">
                      <Card>
                        <CardHeader>
                          <CardTitle>Current Score</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">0%</div>
                          <p className="text-sm text-muted-foreground">Assessment in progress</p>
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
                ) : (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <Card key={index}>
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="font-medium">HIPAA Assessment #{index + 1}</div>
                              <div className="text-sm text-muted-foreground">Completed assessment</div>
                            </div>
                            <Badge variant="outline">Completed</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}