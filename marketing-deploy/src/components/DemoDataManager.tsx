import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useDemoData } from '@/hooks/useDemoData';
import { 
  Database, 
  Users, 
  CheckSquare, 
  FileText, 
  Shield, 
  ClipboardList,
  Loader2,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

export const DemoDataManager = () => {
  const { loading, lastSeedResult, seedDemoData, clearDemoData } = useDemoData();

  const handleSeedData = async () => {
    await seedDemoData(false);
  };

  const handleClearAndReseed = async () => {
    await clearDemoData();
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Demo Data Manager
        </CardTitle>
        <CardDescription>
          Create realistic demo data for pilot testing and investor demonstrations.
          This will populate your system with sample users, tasks, evidence, reports, and assessments.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button 
            onClick={handleSeedData}
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Seed Demo Data
          </Button>
          
          <Button 
            onClick={handleClearAndReseed}
            disabled={loading}
            variant="outline"
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            Clear & Reseed
          </Button>
        </div>

        {/* Last Seed Result */}
        {lastSeedResult && (
          <>
            <Separator />
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {lastSeedResult.success ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <h3 className="font-semibold text-green-600">Demo Data Created Successfully</h3>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <h3 className="font-semibold text-red-600">Demo Data Creation Failed</h3>
                  </>
                )}
              </div>

              {lastSeedResult.success && lastSeedResult.created && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <Users className="h-4 w-4 text-blue-600" />
                    <div>
                      <div className="font-semibold">{lastSeedResult.created.users}</div>
                      <div className="text-sm text-muted-foreground">Users</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <CheckSquare className="h-4 w-4 text-green-600" />
                    <div>
                      <div className="font-semibold">{lastSeedResult.created.tasks}</div>
                      <div className="text-sm text-muted-foreground">Tasks</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <FileText className="h-4 w-4 text-purple-600" />
                    <div>
                      <div className="font-semibold">{lastSeedResult.created.evidence}</div>
                      <div className="text-sm text-muted-foreground">Evidence</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <ClipboardList className="h-4 w-4 text-orange-600" />
                    <div>
                      <div className="font-semibold">{lastSeedResult.created.reports}</div>
                      <div className="text-sm text-muted-foreground">Reports</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <Shield className="h-4 w-4 text-red-600" />
                    <div>
                      <div className="font-semibold">{lastSeedResult.created.assessments}</div>
                      <div className="text-sm text-muted-foreground">Assessments</div>
                    </div>
                  </div>
                </div>
              )}

              {lastSeedResult.demo_users && (
                <div className="space-y-3">
                  <h4 className="font-medium">Demo User Accounts</h4>
                  <div className="grid gap-2">
                    {lastSeedResult.demo_users.map((user, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{user.email}</div>
                            <div className="text-sm text-muted-foreground">ID: {user.id}</div>
                          </div>
                        </div>
                        <Badge variant={
                          user.role === 'admin' ? 'destructive' :
                          user.role === 'compliance_officer' ? 'default' :
                          user.role === 'auditor' ? 'secondary' : 'outline'
                        }>
                          {user.role.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {lastSeedResult.error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-red-800">{lastSeedResult.error}</div>
                </div>
              )}
            </div>
          </>
        )}

        <Separator />
        
        {/* Demo Data Info */}
        <div className="space-y-3">
          <h4 className="font-medium">What Demo Data Includes</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>5 demo users with different roles (admin, compliance officer, auditor, dentist, hygienist)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4" />
                <span>6 sample compliance tasks with various statuses</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span>4 evidence documents linked to tasks</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                <span>3 compliance reports (generated and draft)</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>2 risk assessments (completed and in-progress)</span>
              </div>
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                <span>Realistic audit log entries for all activities</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <Database className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <strong>Note:</strong> Demo users are created with email addresses ending in @protexa-demo.com 
              and can be used to test different role-based access controls. All demo data is clearly labeled 
              and can be safely removed using the "Clear & Reseed" option.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};