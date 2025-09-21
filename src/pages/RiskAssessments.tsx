import React, { useState } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText, TrendingUp, AlertTriangle } from 'lucide-react';
import { AssessmentStepper } from '@/components/AssessmentStepper';
import { QuestionCard } from '@/components/QuestionCard';
import { ScoringPanel } from '@/components/ScoringPanel';
import { AssessmentResults } from '@/components/AssessmentResults';
import { PastAssessments } from '@/components/PastAssessments';

type AssessmentStatus = 'not-started' | 'in-progress' | 'completed';

interface Assessment {
  id: string;
  title: string;
  status: AssessmentStatus;
  progress: number;
  score?: number;
  date: string;
}

const mockAssessments: Assessment[] = [
  {
    id: '1',
    title: 'Q4 2024 HIPAA Assessment',
    status: 'completed',
    progress: 100,
    score: 87,
    date: '2024-12-15'
  },
  {
    id: '2',
    title: 'Q3 2024 HIPAA Assessment',
    status: 'completed',
    progress: 100,
    score: 92,
    date: '2024-09-15'
  }
];

export default function RiskAssessments() {
  const { assessments, loading, createAssessment, updateAssessment, getAssessment } = useRiskAssessments();
  const [activeTab, setActiveTab] = useState('new');
  const [currentAssessment, setCurrentAssessment] = useState<typeof assessments[0] | null>(null);
  const [showResults, setShowResults] = useState(false);

  const startNewAssessment = () => {
    const newAssessment: Assessment = {
      id: Date.now().toString(),
      title: `New Assessment - ${new Date().toLocaleDateString()}`,
      status: 'in-progress',
      progress: 0,
      date: new Date().toISOString()
    };
    setCurrentAssessment(newAssessment);
    setActiveTab('assessment');
  };

  const completeAssessment = (score: number) => {
    if (currentAssessment) {
      setCurrentAssessment({
        ...currentAssessment,
        status: 'completed',
        progress: 100,
        score
      });
      setShowResults(true);
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <SidebarInset className="flex-1">
          <div className="flex flex-col h-full">
            {/* Header */}
            <header className="flex items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div>
                  <h1 className="text-2xl font-semibold text-foreground">HIPAA Risk Assessment</h1>
                  <p className="text-sm text-muted-foreground">
                    Comprehensive compliance evaluation and gap analysis
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab('past')}
                  className="gap-2"
                >
                  <FileText className="h-4 w-4" />
                  View Past Assessments
                </Button>
                <Button 
                  onClick={startNewAssessment}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Start New Assessment
                </Button>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
                {/* Overview Tab */}
                <TabsContent value="new" className="mt-0 h-full">
                  <div className="grid gap-6 h-full">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                          <CardTitle className="text-sm font-medium">Last Assessment Score</CardTitle>
                          <TrendingUp className="h-4 w-4 text-success" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-success">87%</div>
                          <p className="text-xs text-muted-foreground">+5% from previous</p>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                          <CardTitle className="text-sm font-medium">Risk Level</CardTitle>
                          <AlertTriangle className="h-4 w-4 text-accent" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-accent">Medium</div>
                          <p className="text-xs text-muted-foreground">Requires attention</p>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                          <CardTitle className="text-sm font-medium">Next Assessment Due</CardTitle>
                          <FileText className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">15 days</div>
                          <p className="text-xs text-muted-foreground">Q1 2025 assessment</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Assessment Categories Preview */}
                    <Card className="flex-1">
                      <CardHeader>
                        <CardTitle>Assessment Categories</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          HIPAA compliance evaluation across three main safeguard areas
                        </p>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">Administrative Safeguards</h4>
                              <Badge variant="secondary">12 questions</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Policies, procedures, and workforce training requirements
                            </p>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">Physical Safeguards</h4>
                              <Badge variant="secondary">8 questions</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Physical access controls and workstation security
                            </p>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">Technical Safeguards</h4>
                              <Badge variant="secondary">15 questions</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Technology controls and information access management
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                {/* Active Assessment Tab */}
                <TabsContent value="assessment" className="mt-0 h-full">
                  {currentAssessment && !showResults ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                      <div className="lg:col-span-2 space-y-6">
                        <AssessmentStepper currentStep={0} />
                        <QuestionCard 
                          question="Do you enforce unique user identification for each person or entity accessing electronic protected health information?"
                          reference="HIPAA §164.312(a)(2)(i)"
                          onAnswer={(answer) => console.log(answer)}
                        />
                      </div>
                      <div className="space-y-6">
                        <ScoringPanel 
                          adminScore={75}
                          physicalScore={60}
                          technicalScore={80}
                          overallScore={72}
                        />
                      </div>
                    </div>
                  ) : showResults && currentAssessment ? (
                    <AssessmentResults 
                      assessment={currentAssessment}
                      onStartNew={() => {
                        setShowResults(false);
                        setCurrentAssessment(null);
                        setActiveTab('new');
                      }}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-muted-foreground">No active assessment</p>
                    </div>
                  )}
                </TabsContent>

                {/* Past Assessments Tab */}
                <TabsContent value="past" className="mt-0 h-full">
                  <PastAssessments assessments={mockAssessments} />
                </TabsContent>
              </Tabs>
            </main>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}