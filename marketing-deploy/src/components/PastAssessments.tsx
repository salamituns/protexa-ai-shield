import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  MoreHorizontal, 
  Eye, 
  Download, 
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Assessment {
  id: string;
  title: string;
  status: string;
  progress: number;
  score?: number;
  date: string;
}

interface PastAssessmentsProps {
  assessments: Assessment[];
}

export function PastAssessments({ assessments }: PastAssessmentsProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-success/10 text-success">Completed</Badge>;
      case 'in-progress':
        return <Badge className="bg-accent/10 text-accent">In Progress</Badge>;
      default:
        return <Badge variant="secondary">Not Started</Badge>;
    }
  };

  const getRiskLevel = (score: number) => {
    if (score >= 85) return { level: 'Low', color: 'text-success' };
    if (score >= 70) return { level: 'Medium', color: 'text-accent' };
    return { level: 'High', color: 'text-destructive' };
  };

  const getScoreTrend = (currentScore: number, previousScore?: number) => {
    if (!previousScore) return null;
    
    if (currentScore > previousScore) {
      return <TrendingUp className="h-4 w-4 text-success" />;
    } else if (currentScore < previousScore) {
      return <TrendingDown className="h-4 w-4 text-destructive" />;
    }
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Assessment History</h2>
          <p className="text-sm text-muted-foreground">
            View and manage past HIPAA risk assessments
          </p>
        </div>
        <Button className="gap-2">
          <Download className="h-4 w-4" />
          Export All
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{assessments.length}</div>
              <p className="text-sm text-muted-foreground">Total Assessments</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-success">
                {assessments.filter(a => a.score && a.score >= 85).length}
              </div>
              <p className="text-sm text-muted-foreground">Low Risk</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">
                {assessments.filter(a => a.score && a.score >= 70 && a.score < 85).length}
              </div>
              <p className="text-sm text-muted-foreground">Medium Risk</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-destructive">
                {assessments.filter(a => a.score && a.score < 70).length}
              </div>
              <p className="text-sm text-muted-foreground">High Risk</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assessments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Assessment</TableHead>
                <TableHead>Date Completed</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Overall Score</TableHead>
                <TableHead>Risk Level</TableHead>
                <TableHead>Trend</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assessments.map((assessment, index) => {
                const risk = assessment.score ? getRiskLevel(assessment.score) : null;
                const previousScore = index < assessments.length - 1 ? assessments[index + 1].score : undefined;
                
                return (
                  <TableRow key={assessment.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{assessment.title}</div>
                        <div className="text-sm text-muted-foreground">ID: {assessment.id}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(assessment.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(assessment.status)}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {assessment.score ? `${assessment.score}%` : '-'}
                      </div>
                    </TableCell>
                    <TableCell>
                      {risk && (
                        <span className={`font-medium ${risk.color}`}>
                          {risk.level}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {assessment.score && getScoreTrend(assessment.score, previousScore)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2">
                            <Eye className="h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <Download className="h-4 w-4" />
                            Export Report
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="gap-2 text-destructive">
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}