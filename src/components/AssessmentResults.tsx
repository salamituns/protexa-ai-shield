import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  Download, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Shield,
  Lock,
  Server,
  FileText,
  Calendar
} from 'lucide-react';

interface Assessment {
  id: string;
  title: string;
  status: string;
  progress: number;
  score?: number;
  date: string;
}

interface AssessmentResultsProps {
  assessment: Assessment;
  onStartNew: () => void;
}

export function AssessmentResults({ assessment, onStartNew }: AssessmentResultsProps) {
  const overallScore = assessment.score || 75;
  
  const getRiskLevel = (score: number) => {
    if (score >= 85) return { level: 'Low Risk', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle };
    if (score >= 70) return { level: 'Medium Risk', color: 'text-accent', bg: 'bg-accent/10', icon: AlertTriangle };
    return { level: 'High Risk', color: 'text-destructive', bg: 'bg-destructive/10', icon: XCircle };
  };

  const risk = getRiskLevel(overallScore);
  const RiskIcon = risk.icon;

  const categoryScores = {
    administrative: 82,
    physical: 65,
    technical: 78
  };

  const strengths = [
    'Strong password policies and user authentication controls',
    'Comprehensive audit logging and monitoring systems',
    'Well-documented incident response procedures',
    'Regular staff training and awareness programs'
  ];

  const weaknesses = [
    'Physical access controls need improvement',
    'Missing encryption for some data transmissions',
    'Incomplete business associate agreements',
    'Backup and recovery procedures require documentation'
  ];

  const recommendations = [
    {
      priority: 'High',
      action: 'Implement badge-based physical access control system',
      timeline: '30 days',
      category: 'Physical'
    },
    {
      priority: 'Medium',
      action: 'Update and execute all business associate agreements',
      timeline: '60 days',
      category: 'Administrative'
    },
    {
      priority: 'Medium',
      action: 'Enable encryption for all data transmissions',
      timeline: '45 days',
      category: 'Technical'
    },
    {
      priority: 'Low',
      action: 'Document backup and disaster recovery procedures',
      timeline: '90 days',
      category: 'Administrative'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Assessment Complete</h2>
          <p className="text-sm text-muted-foreground">
            Completed on {new Date(assessment.date).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Button onClick={onStartNew} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Start New Assessment
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overall Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiskIcon className={`h-5 w-5 ${risk.color}`} />
                Overall Compliance Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold text-primary">{overallScore}%</div>
                <Badge className={`${risk.bg} ${risk.color} text-sm px-4 py-1`}>
                  {risk.level}
                </Badge>
                <Progress value={overallScore} className="h-4" />
                <p className="text-sm text-muted-foreground">
                  Your organization demonstrates {overallScore >= 85 ? 'excellent' : overallScore >= 70 ? 'good' : 'developing'} HIPAA compliance readiness
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Category Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-primary" />
                    <div>
                      <h4 className="font-medium">Administrative Safeguards</h4>
                      <p className="text-sm text-muted-foreground">Policies and workforce training</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">{categoryScores.administrative}%</div>
                    <Progress value={categoryScores.administrative} className="w-20 h-2" />
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="h-5 w-5 text-secondary" />
                    <div>
                      <h4 className="font-medium">Physical Safeguards</h4>
                      <p className="text-sm text-muted-foreground">Access controls and security</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">{categoryScores.physical}%</div>
                    <Progress value={categoryScores.physical} className="w-20 h-2" />
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Server className="h-5 w-5 text-accent" />
                    <div>
                      <h4 className="font-medium">Technical Safeguards</h4>
                      <p className="text-sm text-muted-foreground">Technology and access management</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">{categoryScores.technical}%</div>
                    <Progress value={categoryScores.technical} className="w-20 h-2" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strengths and Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-success">
                  <CheckCircle className="h-5 w-5" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {strengths.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <XCircle className="h-5 w-5" />
                  Areas for Improvement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {weaknesses.map((weakness, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recommendations Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Action Items
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.map((rec, index) => (
                <div key={index} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge 
                      variant={rec.priority === 'High' ? 'destructive' : rec.priority === 'Medium' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {rec.priority}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{rec.category}</span>
                  </div>
                  <p className="text-sm font-medium">{rec.action}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {rec.timeline}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Based on your assessment results, we recommend:
              </p>
              <ul className="text-sm space-y-2">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  Address high-priority items within 30 days
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  Schedule quarterly follow-up assessments
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  Export and share report with stakeholders
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}