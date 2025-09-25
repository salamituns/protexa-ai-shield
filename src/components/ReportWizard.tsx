import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { useAIService, AIReportResult } from "@/hooks/useAIService";
import { useEvidence } from "@/hooks/useEvidence";
import { useRiskAssessments } from "@/hooks/useRiskAssessments";
import { 
  FileText, 
  Users, 
  Shield, 
  BarChart3, 
  Calendar,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Loader2,
  RefreshCw,
  Download,
  Eye
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ReportWizardProps {
  onComplete: (reportData: {
    title: string;
    type: string;
    content?: any;
  }) => void;
}

type WizardStep = 1 | 2 | 3 | 4;

export function ReportWizard({ onComplete }: ReportWizardProps) {
  const { toast } = useToast();
  const { generateReport, loading: aiLoading } = useAIService();
  const { evidence } = useEvidence();
  const { riskAssessments } = useRiskAssessments();
  
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [formData, setFormData] = useState({
    reportType: "",
    title: "",
    description: "",
    assessments: [] as string[],
    evidenceCategories: [] as string[],
    dateRange: {
      start: "",
      end: ""
    },
    customNotes: "",
    enableAI: true
  });
  const [aiReport, setAiReport] = useState<AIReportResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const reportTypes = [
    {
      id: "risk_assessment",
      title: "Risk Assessment Report", 
      description: "Comprehensive HIPAA risk analysis with scoring and recommendations",
      icon: Shield
    },
    {
      id: "executive_summary",
      title: "Executive Summary Report",
      description: "High-level compliance overview for leadership and board members",
      icon: Users
    },
    {
      id: "audit_report", 
      title: "Audit Report",
      description: "Detailed documentation trail for audit readiness",
      icon: FileText
    },
    {
      id: "compliance_status",
      title: "Compliance Status Report", 
      description: "Current compliance status and gap analysis",
      icon: BarChart3
    }
  ];

  const assessmentOptions = [
    "Q3 2025 HIPAA Risk Assessment",
    "Administrative Safeguards Review", 
    "Physical Safeguards Audit",
    "Technical Safeguards Evaluation"
  ];

  const evidenceCategories = [
    "Policy Documents",
    "Business Associate Agreements",
    "Training Records", 
    "Security Logs",
    "Audit Reports",
    "Incident Reports"
  ];

  const getStepProgress = () => (currentStep / 4) * 100;

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as WizardStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as WizardStep);
    }
  };

  const generateAIReport = async () => {
    if (!formData.reportType) return;
    
    setIsGenerating(true);
    try {
      const assessmentData = riskAssessments.length > 0 ? {
        totalAssessments: riskAssessments.length,
        recentAssessments: riskAssessments.slice(0, 5).map(a => ({
          id: a.id,
          title: a.title,
          score: a.score,
          status: a.status,
          created_at: a.created_at
        }))
      } : {};

      const filteredEvidence = evidence.filter(e => 
        formData.evidenceCategories.length === 0 || 
        formData.evidenceCategories.includes(e.category || '')
      );

      const result = await generateReport(
        formData.reportType,
        formData,
        assessmentData,
        filteredEvidence
      );

      if (result) {
        setAiReport(result);
        setShowPreview(true);
        toast({
          title: "AI Report Generated",
          description: "Your AI-powered report has been generated successfully",
        });
      }
    } catch (error) {
      console.error('Error generating AI report:', error);
      toast({
        title: "Report Generation Error",
        description: "Failed to generate AI report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleComplete = () => {
    if (formData.enableAI && aiReport) {
      // Use AI-generated report
      const reportData = {
        title: aiReport.title,
        type: formData.reportType,
        content: {
          ...formData,
          aiGenerated: true,
          aiReport: aiReport
        },
      };
      onComplete(reportData);
    } else {
      // Use traditional report data
      const reportData = {
        title: formData.title || `${formData.reportType} Report`,
        type: formData.reportType,
        content: formData,
      };
      onComplete(reportData);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Choose Report Type</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Select the type of report you want to generate
              </p>
            </div>
            
            <RadioGroup 
              value={formData.reportType} 
              onValueChange={(value) => setFormData({ ...formData, reportType: value })}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reportTypes.map((type) => (
                  <Label key={type.id} htmlFor={type.id} className="cursor-pointer">
                    <Card className={`hover:bg-accent/50 transition-colors ${formData.reportType === type.id ? 'ring-2 ring-primary' : ''}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <RadioGroupItem value={type.id} id={type.id} className="mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <type.icon className="h-5 w-5 text-primary" />
                              <h4 className="font-medium">{type.title}</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">{type.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Label>
                ))}
              </div>
            </RadioGroup>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Report Details</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Provide basic information about your report
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Report Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter report title"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the report purpose"
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.dateRange.start}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      dateRange: { ...formData.dateRange, start: e.target.value }
                    })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.dateRange.end}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      dateRange: { ...formData.dateRange, end: e.target.value }
                    })}
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enableAI"
                  checked={formData.enableAI}
                  onCheckedChange={(checked) => setFormData({ ...formData, enableAI: !!checked })}
                />
                <Label htmlFor="enableAI" className="text-sm cursor-pointer">
                  Enable AI-powered report generation
                </Label>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Select Data Sources</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Choose which assessments and evidence to include in the report
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <Label className="text-base font-medium mb-4 block">Risk Assessments</Label>
                <div className="space-y-3">
                  {assessmentOptions.map((assessment) => (
                    <div key={assessment} className="flex items-center space-x-2">
                      <Checkbox
                        id={assessment}
                        checked={formData.assessments.includes(assessment)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({
                              ...formData,
                              assessments: [...formData.assessments, assessment]
                            });
                          } else {
                            setFormData({
                              ...formData,
                              assessments: formData.assessments.filter(a => a !== assessment)
                            });
                          }
                        }}
                      />
                      <Label htmlFor={assessment} className="text-sm cursor-pointer">
                        {assessment}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">Evidence Categories</Label>
                <div className="space-y-3">
                  {evidenceCategories.map((category) => (
                    <div key={category} className="flex items-center space-x-2">
                      <Checkbox
                        id={category}
                        checked={formData.evidenceCategories.includes(category)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({
                              ...formData,
                              evidenceCategories: [...formData.evidenceCategories, category]
                            });
                          } else {
                            setFormData({
                              ...formData,
                              evidenceCategories: formData.evidenceCategories.filter(c => c !== category)
                            });
                          }
                        }}
                      />
                      <Label htmlFor={category} className="text-sm cursor-pointer">
                        {category}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Review & Generate</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Review your selections and add any final notes
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Report Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Report Type</Label>
                  <p className="text-sm">{reportTypes.find(t => t.id === formData.reportType)?.title}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Title</Label>
                  <p className="text-sm">{formData.title || "Untitled Report"}</p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Date Range</Label>
                  <p className="text-sm">
                    {formData.dateRange.start} to {formData.dateRange.end}
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Selected Assessments</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.assessments.map((assessment) => (
                      <Badge key={assessment} variant="secondary" className="text-xs">
                        {assessment}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Evidence Categories</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {formData.evidenceCategories.map((category) => (
                      <Badge key={category} variant="outline" className="text-xs">
                        {category}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div>
              <Label htmlFor="customNotes">Additional Notes (Optional)</Label>
              <Textarea
                id="customNotes"
                value={formData.customNotes}
                onChange={(e) => setFormData({ ...formData, customNotes: e.target.value })}
                placeholder="Add any custom instructions or notes for the AI report generation"
                className="mt-2"
              />
            </div>

            {/* AI Report Generation */}
            {formData.enableAI && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary">
                    <Sparkles className="h-5 w-5" />
                    AI-Powered Report Generation
                  </CardTitle>
                  <CardDescription>
                    Generate a comprehensive, AI-powered report based on your data and selections
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">AI Report Status</p>
                      <p className="text-xs text-muted-foreground">
                        {aiReport ? 'Report generated successfully' : 'No AI report generated yet'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {aiReport && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowPreview(!showPreview)}
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          {showPreview ? 'Hide' : 'Preview'}
                        </Button>
                      )}
                      <Button
                        onClick={generateAIReport}
                        disabled={isGenerating || !formData.reportType}
                        className="gap-2"
                      >
                        {isGenerating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                        {isGenerating ? 'Generating...' : aiReport ? 'Regenerate' : 'Generate AI Report'}
                      </Button>
                    </div>
                  </div>

                  {/* AI Report Preview */}
                  {showPreview && aiReport && (
                    <div className="mt-4 p-4 border rounded-lg bg-background">
                      <h4 className="font-medium mb-2">{aiReport.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{aiReport.summary}</p>
                      
                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Key Sections:</h5>
                        <div className="space-y-1">
                          {aiReport.sections.slice(0, 3).map((section, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs">
                              <Badge variant={section.priority === 'high' ? 'destructive' : section.priority === 'medium' ? 'default' : 'secondary'}>
                                {section.priority}
                              </Badge>
                              <span>{section.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Generated: {new Date(aiReport.metadata.generatedAt).toLocaleString()}</span>
                          <span>{aiReport.metadata.dataPoints} data points</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Progress Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-light tracking-tight">Generate New Report</h2>
          <Badge variant="outline">Step {currentStep} of 4</Badge>
        </div>
        <Progress value={getStepProgress()} className="w-full" />
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="p-8">
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="flex gap-2">
          {currentStep < 4 ? (
            <Button
              onClick={handleNext}
              disabled={!formData.reportType}
              className="gap-2"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              className="gap-2 bg-primary text-primary-foreground"
            >
              <CheckCircle2 className="h-4 w-4" />
              Generate Report
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}