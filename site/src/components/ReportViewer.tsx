import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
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
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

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
  keyRisks?: string[];
  keyStrengths?: string[];
}

interface ReportViewerProps {
  report: ReportData;
}

export function ReportViewer({ report }: ReportViewerProps) {
  const { toast } = useToast();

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

  const keyRisks = report.keyRisks || [
    "No immediate risks identified",
    "Continue monitoring compliance status"
  ];

  const keyStrengths = report.keyStrengths || [
    "No completed assessments yet",
    "Start your first assessment to see strengths"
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

  const handleDownloadPDF = async () => {
    try {
      const element = document.getElementById('report-content');
      if (!element) {
        toast({
          title: "Error",
          description: "Report content not found",
          variant: "destructive",
        });
        return;
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${report.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.pdf`);
      
      toast({
        title: "Success",
        description: "PDF downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    }
  };

  const handleDownloadExcel = () => {
    try {
      // Prepare data for Excel export
      const worksheetData = [
        ['Report Information'],
        ['Report Name', report.name],
        ['Report Type', report.type],
        ['Created On', report.createdOn],
        ['Created By', report.createdBy],
        ['Status', report.status],
        ['Overall Score', `${report.score}%`],
        [''],
        ['Category Scores'],
        ['Administrative Safeguards', `${report.categories.administrative}%`],
        ['Physical Safeguards', `${report.categories.physical}%`],
        ['Technical Safeguards', `${report.categories.technical}%`],
        [''],
        ['Key Risks'],
        ...report.keyRisks?.map(risk => [risk]) || [],
        [''],
        ['Key Strengths'],
        ...report.keyStrengths?.map(strength => [strength]) || [],
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Compliance Report');

      XLSX.writeFile(workbook, `${report.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.xlsx`);
      
      toast({
        title: "Success",
        description: "Excel file downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate Excel file",
        variant: "destructive",
      });
    }
  };

  const handleShareWithAuditor = () => {
    try {
      // Generate a shareable link (in a real app, this would create a secure shareable link)
      const shareData = {
        title: report.name,
        text: `HIPAA Compliance Report - ${report.type}`,
        url: window.location.href,
      };

      if (navigator.share) {
        navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied",
          description: "Report link copied to clipboard. Share this with your auditor.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share report",
        variant: "destructive",
      });
    }
  };

  return (
    <div id="report-content" className="space-y-8">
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
          <Button variant="outline" size="sm" className="gap-2" onClick={handleDownloadPDF}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleDownloadExcel}>
            <Download className="h-4 w-4" />
            Download Excel
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleShareWithAuditor}>
            <Share2 className="h-4 w-4" />
            Share with Auditor
          </Button>
        </div>
      </div>

      <Separator />

      {/* Report Viewer - Charts Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Report Viewer
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Overall Compliance Score */}
          <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Overall Compliance Score</h3>
              <Badge className={`${riskLevel.bg} ${riskLevel.color} border-0 px-3 py-1 text-sm font-medium`}>
                {riskLevel.level}
              </Badge>
            </div>
            <div className="flex items-center gap-6 mb-6">
              <div className="text-5xl font-bold text-gray-800">{report.score}%</div>
              <div className="flex-1">
                <Progress value={report.score} className="h-6" />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Your organization's HIPAA compliance posture is moderate but trending upward. 
              Key gaps remain in physical safeguards and access monitoring.
            </p>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
              <h4 className="text-lg font-semibold mb-6 text-center text-gray-800">Compliance Distribution</h4>
              <div className="h-72 flex items-center justify-center">
                <ChartContainer config={chartConfig} className="w-full h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        dataKey="value"
                        paddingAngle={2}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip 
                        content={<ChartTooltipContent />}
                        formatter={(value, name) => [`${value}%`, name]}
                      />
                      <ChartLegend 
                        content={<ChartLegendContent />}
                        verticalAlign="bottom"
                        height={36}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </div>

            {/* Bar Chart Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
              <h4 className="text-lg font-semibold mb-6 text-center text-gray-800">Category Breakdown</h4>
              <div className="h-72">
                <ChartContainer config={chartConfig} className="w-full h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={barData} 
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                    >
                      <XAxis 
                        dataKey="category" 
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                      />
                      <YAxis 
                        domain={[0, 120]}
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        axisLine={false}
                        tickLine={false}
                        tickCount={6}
                      />
                      <ChartTooltip 
                        content={<ChartTooltipContent />}
                        formatter={(value) => [`${value}%`, 'Score']}
                      />
                      <Bar 
                        dataKey="score" 
                        fill="hsl(var(--primary))" 
                        radius={[6, 6, 0, 0]}
                        maxBarSize={60}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </div>
          </div>

          {/* Category Progress Bars */}
          <div className="mt-8 space-y-4">
            <h4 className="text-md font-semibold">Detailed Category Scores</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Administrative Safeguards</span>
                <span className="font-bold">{report.categories.administrative}%</span>
              </div>
              <Progress value={report.categories.administrative} className="h-3" />
              
              <div className="flex items-center justify-between">
                <span className="font-medium">Physical Safeguards</span>
                <span className="font-bold">{report.categories.physical}%</span>
              </div>
              <Progress value={report.categories.physical} className="h-3" />
              
              <div className="flex items-center justify-between">
                <span className="font-medium">Technical Safeguards</span>
                <span className="font-bold">{report.categories.technical}%</span>
              </div>
              <Progress value={report.categories.technical} className="h-3" />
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