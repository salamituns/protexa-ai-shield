import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Download, 
  Share2, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp,
  BarChart3
} from "lucide-react";
import { 
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent
} from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";

interface ReportData {
  id: string;
  name: string;
  type: string;
  createdOn: string;
  createdBy: string;
  status: string;
  score: number;
  categories: {
    administrative: number;
    physical: number;
    technical: number;
  };
}

interface ReportViewerProps {
  report: ReportData;
}

export function ReportViewer({ report }: ReportViewerProps) {
  const categoryData = [
    { name: "Administrative Safeguards", value: report.categories.administrative, fill: "hsl(var(--primary))" },
    { name: "Physical Safeguards", value: report.categories.physical, fill: "hsl(var(--secondary))" },
    { name: "Technical Safeguards", value: report.categories.technical, fill: "hsl(var(--accent))" }
  ];

  const barData = [
    { category: "Administrative", score: report.categories.administrative },
    { category: "Physical", score: report.categories.physical },
    { category: "Technical", score: report.categories.technical }
  ];

  const getRiskLevel = (score: number) => {
    if (score >= 80) return { level: "Low Risk", color: "text-green-600", bg: "bg-green-100 dark:bg-green-900" };
    if (score >= 60) return { level: "Medium Risk", color: "text-orange-600", bg: "bg-orange-100 dark:bg-orange-900" };
    return { level: "High Risk", color: "text-red-600", bg: "bg-red-100 dark:bg-red-900" };
  };

  const riskLevel = getRiskLevel(report.score);

  const keyRisks = [
    "Missing Facility Access Monitoring",
    "Lack of Mobile Device Encryption", 
    "Incomplete Incident Response Procedures"
  ];

  const keyStrengths = [
    "Staff Training Completed (100%)",
    "Multi-Factor Authentication Enabled",
    "Regular Security Risk Assessments",
    "Updated Business Associate Agreements"
  ];

  const chartConfig = {
    administrative: {
      label: "Administrative",
      color: "hsl(var(--primary))",
    },
    physical: {
      label: "Physical", 
      color: "hsl(var(--secondary))",
    },
    technical: {
      label: "Technical",
      color: "hsl(var(--accent))",
    },
  };

  return (
    <div className="space-y-8">
      {/* Report Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl font-light tracking-tight">{report.name}</h2>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Created by {report.createdBy}</span>
            <span>•</span>
            <span>{report.createdOn}</span>
            <span>•</span>
            <Badge variant="outline">{report.type}</Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Download Excel
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share with Auditor
          </Button>
        </div>
      </div>

      <Separator />

      {/* Overall Compliance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Overall Compliance Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{report.score}%</span>
                <Badge className={`${riskLevel.bg} ${riskLevel.color} border-0`}>
                  {riskLevel.level}
                </Badge>
              </div>
              <Progress value={report.score} className="w-full h-4" />
              <p className="text-sm text-muted-foreground">
                Your organization's HIPAA compliance posture is moderate but trending upward. 
                Key gaps remain in physical safeguards and access monitoring.
              </p>
            </div>

            <div className="h-48">
              <ChartContainer config={chartConfig}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Administrative Safeguards</span>
                  <span className="font-bold">{report.categories.administrative}%</span>
                </div>
                <Progress value={report.categories.administrative} className="h-2" />
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Physical Safeguards</span>
                  <span className="font-bold">{report.categories.physical}%</span>
                </div>
                <Progress value={report.categories.physical} className="h-2" />
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Technical Safeguards</span>
                  <span className="font-bold">{report.categories.technical}%</span>
                </div>
                <Progress value={report.categories.technical} className="h-2" />
              </div>
            </div>

            <div className="h-48">
              <ChartContainer config={chartConfig}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis dataKey="category" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="score" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Findings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Key Risks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Key Risks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {keyRisks.map((risk, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5">
                  <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{risk}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Strengths */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              Key Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {keyStrengths.map((strength, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{strength}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights & Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            AI Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="p-6 rounded-lg bg-primary/5 border border-primary/20">
              <h4 className="font-medium mb-3 text-primary">Priority Actions</h4>
              <div className="space-y-2 text-sm">
                <p>• <strong>Immediate:</strong> Implement facility access monitoring and mobile device encryption policies</p>
                <p>• <strong>Short-term:</strong> Update incident response procedures and conduct tabletop exercises</p>
                <p>• <strong>Long-term:</strong> Establish regular vendor security assessments and contract reviews</p>
              </div>
            </div>

            <div className="p-6 rounded-lg bg-secondary/5 border border-secondary/20">
              <h4 className="font-medium mb-3 text-secondary">Compliance Outlook</h4>
              <p className="text-sm text-muted-foreground">
                Your organization should prioritize encryption and facility monitoring to reduce HIPAA audit exposure. 
                With focused attention on physical safeguards, you could achieve an 85%+ compliance score within the next quarter.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}