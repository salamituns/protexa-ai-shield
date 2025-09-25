import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useAIService } from "@/hooks/useAIService";
import { useEvidence } from "@/hooks/useEvidence";
import { useTasks } from "@/hooks/useTasks";
import { 
  Download, 
  Share2, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp,
  Users,
  FileText,
  RefreshCw,
  Edit3,
  Save,
  X,
  Loader2
} from "lucide-react";
import { 
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface ExecutiveSummaryProps {
  score: number;
  categoryScores?: {
    administrative: number;
    physical: number;
    technical: number;
  };
  keyRisks?: string[];
  keyStrengths?: string[];
  scoreTrend?: number;
  assessmentData?: any;
  enableAI?: boolean;
}

export function ExecutiveSummary({ 
  score, 
  categoryScores = { administrative: 0, physical: 0, technical: 0 },
  keyRisks = [],
  keyStrengths = [],
  scoreTrend = 0,
  assessmentData,
  enableAI = true
}: ExecutiveSummaryProps) {
  const { toast } = useToast();
  const { generateExecutiveSummary, loading: aiLoading } = useAIService();
  const { evidence } = useEvidence();
  const { tasks } = useTasks();
  
  const [aiSummary, setAiSummary] = useState<{
    summary: string;
    keyRisks: string[];
    topActions: string[];
    sources: string[];
  } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate AI summary when component mounts or data changes
  useEffect(() => {
    if (enableAI && assessmentData && !aiSummary) {
      generateAISummary();
    }
  }, [enableAI, assessmentData]);

  const generateAISummary = async () => {
    if (!assessmentData) return;
    
    setIsGenerating(true);
    try {
      const taskStats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        pending: tasks.filter(t => t.status === 'pending').length,
        overdue: tasks.filter(t => t.status === 'overdue').length
      };

      const result = await generateExecutiveSummary(assessmentData, evidence.length, taskStats);
      if (result) {
        setAiSummary(result);
        setEditedSummary(result.summary);
      }
    } catch (error) {
      console.error('Error generating AI summary:', error);
      toast({
        title: "AI Summary Error",
        description: "Failed to generate executive summary. Using fallback content.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditedSummary(aiSummary?.summary || "");
  };

  const handleSave = () => {
    if (aiSummary) {
      setAiSummary({ ...aiSummary, summary: editedSummary });
    }
    setIsEditing(false);
    toast({
      title: "Summary Updated",
      description: "Executive summary has been updated",
    });
  };

  const handleCancel = () => {
    setEditedSummary(aiSummary?.summary || "");
    setIsEditing(false);
  };

  const getRiskLevel = (score: number) => {
    if (score >= 80) return { 
      level: "Low Risk", 
      color: "text-green-600", 
      bg: "bg-green-100 dark:bg-green-900",
      description: "Strong compliance posture with minimal risk exposure"
    };
    if (score >= 60) return { 
      level: "Medium Risk", 
      color: "text-orange-600", 
      bg: "bg-orange-100 dark:bg-orange-900",
      description: "Moderate compliance posture with some areas needing attention"
    };
    return { 
      level: "High Risk", 
      color: "text-red-600", 
      bg: "bg-red-100 dark:bg-red-900",
      description: "Significant compliance gaps requiring immediate action"
    };
  };

  const riskLevel = getRiskLevel(score);

  const gaugeData = [
    { name: "Compliant", value: score, fill: "hsl(var(--primary))" },
    { name: "Gap", value: 100 - score, fill: "hsl(var(--muted))" }
  ];

  // Use AI-generated content if available, otherwise fall back to props
  const topStrengths = aiSummary?.topActions || (keyStrengths.length > 0 ? keyStrengths : [
    "No completed assessments yet",
    "Start your first assessment to see strengths"
  ]);

  const topWeaknesses = aiSummary?.keyRisks || (keyRisks.length > 0 ? keyRisks : [
    "No immediate risks identified",
    "Continue monitoring compliance status"
  ]);

  const summaryText = aiSummary?.summary || "Compliance assessment completed. Review detailed findings for specific recommendations.";

  const chartConfig = {
    compliant: {
      label: "Compliant",
      color: "hsl(var(--primary))",
    },
    gap: {
      label: "Gap", 
      color: "hsl(var(--muted))",
    },
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl font-light tracking-tight">Executive Summary</h2>
          <p className="text-muted-foreground">
            Board-ready HIPAA compliance overview for leadership review
          </p>
        </div>

        <div className="flex items-center gap-2">
          {enableAI && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={generateAISummary}
              disabled={isGenerating}
              className="gap-2"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isGenerating ? "Generating..." : "Regenerate AI Summary"}
            </Button>
          )}
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Download Summary
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share with Board
          </Button>
        </div>
      </div>

      {/* Compliance Score Gauge */}
      <Card className="relative overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Compliance Posture
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-48 h-36 relative">
                  <div className="absolute inset-0">
                    <ChartContainer config={chartConfig}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={gaugeData}
                            cx="50%"
                            cy="85%"
                            startAngle={180}
                            endAngle={0}
                            innerRadius={40}
                            outerRadius={65}
                            dataKey="value"
                          >
                            {gaugeData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <ChartTooltip content={<ChartTooltipContent />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center pt-6">
                    <div className="text-center">
                      <span className="text-xl font-bold leading-none">{score}</span>
                      <span className="text-sm font-medium ml-0.5">%</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-center space-y-2">
                  <Badge className={`${riskLevel.bg} ${riskLevel.color} border-0 text-base px-5 py-2.5 font-medium`}>
                    {riskLevel.level}
                  </Badge>
                  <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
                    {riskLevel.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950">
                  <div className="text-2xl font-bold text-green-600">{categoryScores.administrative}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Administrative</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-orange-50 dark:bg-orange-950">
                  <div className="text-2xl font-bold text-orange-600">{categoryScores.physical}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Physical</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-950">
                  <div className="text-2xl font-bold text-blue-600">{categoryScores.technical}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Technical</div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Overall Progress</span>
                    <span>{score}%</span>
                  </div>
                  <Progress value={score} className="h-3" />
                </div>
                <p className="text-sm text-muted-foreground">
                  {scoreTrend > 0 ? (
                    <><strong>Trending upward.</strong> Your compliance posture has improved {scoreTrend}% 
                    over recent assessments through focused improvements.</>
                  ) : scoreTrend < 0 ? (
                    <><strong>Trending downward.</strong> Your compliance posture has declined {Math.abs(scoreTrend)}% 
                    in recent assessments. Review and address identified gaps.</>
                  ) : (
                    <><strong>Stable performance.</strong> Your compliance posture has remained consistent 
                    across recent assessments. Continue monitoring for improvement opportunities.</>
                  )}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Plain English Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none text-sm text-muted-foreground space-y-4">
            <p>
              <strong>Overall Assessment:</strong> Your organization maintains a moderate HIPAA compliance posture 
              at 78% with a medium risk profile. While technical safeguards are well-implemented (88%), 
              physical safeguards require immediate attention (59%).
            </p>
            
            <p>
              <strong>Key Trends:</strong> Compliance has improved steadily over the past quarter, primarily 
              due to enhanced technical controls and staff training completion. However, gaps in facility 
              access monitoring and mobile device management present audit exposure.
            </p>
            
            <p>
              <strong>Business Impact:</strong> Current compliance levels support regulatory requirements but 
              leave room for improvement before audit cycles. Addressing physical safeguards could elevate 
              your organization to low-risk status within 90 days.
            </p>
            
            <p>
              <strong>Investment Priority:</strong> Focus resources on facility security infrastructure and 
              mobile device policies to achieve optimal compliance posture and reduce regulatory risk.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* AI-Generated Executive Summary */}
      {enableAI && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Executive Summary
                {aiSummary && (
                  <Badge variant="secondary" className="ml-2">
                    AI Generated
                  </Badge>
                )}
              </CardTitle>
              {aiSummary && !isEditing && (
                <Button variant="ghost" size="sm" onClick={handleEdit} className="gap-2">
                  <Edit3 className="h-4 w-4" />
                  Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                <span>Generating AI summary...</span>
              </div>
            ) : isEditing ? (
              <div className="space-y-4">
                <Textarea
                  value={editedSummary}
                  onChange={(e) => setEditedSummary(e.target.value)}
                  className="min-h-32"
                  placeholder="Enter executive summary..."
                />
                <div className="flex gap-2">
                  <Button onClick={handleSave} size="sm" className="gap-2">
                    <Save className="h-4 w-4" />
                    Save
                  </Button>
                  <Button onClick={handleCancel} variant="outline" size="sm" className="gap-2">
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {summaryText}
                </p>
                
                {/* Sources */}
                {aiSummary?.sources && aiSummary.sources.length > 0 && (
                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium mb-2">Sources:</h4>
                    <div className="flex flex-wrap gap-2">
                      {aiSummary.sources.map((source, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {source}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Top 3 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Top Strengths */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              Top 3 Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topStrengths.map((strength, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950">
                  <div className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium">{strength}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Weaknesses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Top 3 Weaknesses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topWeaknesses.map((weakness, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-destructive/5">
                  <div className="w-6 h-6 rounded-full bg-destructive text-white text-xs flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium">{weakness}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Board Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Board Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg border-2 border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">1</span>
                </div>
                <h4 className="font-medium">Immediate (30 days)</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Approve budget for facility access monitoring system and mobile device management platform.
              </p>
            </div>

            <div className="p-6 rounded-lg border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">2</span>
                </div>
                <h4 className="font-medium">Short-term (90 days)</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Oversight of implementation and staff training programs. Review quarterly compliance metrics.
              </p>
            </div>

            <div className="p-6 rounded-lg border-2 border-primary/20 bg-primary/5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">3</span>
                </div>
                <h4 className="font-medium">Strategic (Annual)</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Establish regular compliance reporting cadence and annual third-party security assessments.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}