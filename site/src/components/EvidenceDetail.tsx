import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { 
  Download, 
  Upload, 
  Trash2, 
  Link,
  FileText, 
  Calendar,
  User,
  Tag,
  Shield,
  AlertCircle,
  CheckCircle,
  History,
  Sparkles
} from "lucide-react";
import { LinkedQuestions } from "@/components/LinkedQuestions";

interface Evidence {
  id: string;
  fileName: string;
  category: string;
  uploadedBy: string;
  uploadDate: string;
  tags: string[];
  hipaaSection: string;
  version: number;
  fileSize: string;
  status: "active" | "archived" | "pending";
}

interface EvidenceDetailProps {
  evidence: Evidence;
  onClose: () => void;
  onUpdate: (evidence: Evidence) => void;
}

interface VersionHistory {
  version: number;
  uploadedBy: string;
  uploadDate: string;
  changeNote: string;
}

interface AuditLog {
  action: string;
  user: string;
  timestamp: string;
  details?: string;
}

const mockVersionHistory: VersionHistory[] = [
  {
    version: 3,
    uploadedBy: "Admin",
    uploadDate: "2025-01-13",
    changeNote: "Updated access control procedures"
  },
  {
    version: 2,
    uploadedBy: "Compliance Officer",
    uploadDate: "2025-01-10",
    changeNote: "Added MFA requirements section"
  },
  {
    version: 1,
    uploadedBy: "IT Manager", 
    uploadDate: "2025-01-05",
    changeNote: "Initial policy document"
  }
];

const mockAuditLog: AuditLog[] = [
  {
    action: "Downloaded",
    user: "Compliance Officer",
    timestamp: "2025-01-13 14:30",
    details: "Downloaded for quarterly review"
  },
  {
    action: "Viewed",
    user: "IT Manager",
    timestamp: "2025-01-13 09:15"
  },
  {
    action: "Uploaded",
    user: "Admin",
    timestamp: "2025-01-13 08:45",
    details: "Version 3 - Updated procedures"
  },
  {
    action: "Linked to Assessment",
    user: "Compliance Officer",
    timestamp: "2025-01-12 16:20",
    details: "Linked to Risk Assessment Q12"
  }
];

export const EvidenceDetail = ({ evidence, onClose, onUpdate }: EvidenceDetailProps) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("details");

  const handleDownload = () => {
    toast({
      title: "Download Started",
      description: `Downloading ${evidence.fileName}`
    });
    // In real app, trigger actual download
  };

  const handleDelete = () => {
    toast({
      title: "File Deleted",
      description: `${evidence.fileName} has been moved to trash`,
      variant: "destructive"
    });
    onClose();
  };

  const handleAssignToRisk = () => {
    toast({
      title: "Assigned to Risk Assessment",
      description: "Evidence linked to relevant risk assessment question"
    });
  };

  const getAIInsights = () => {
    const insights = [];
    
    if (evidence.hipaaSection.includes("164.312")) {
      insights.push({
        type: "compliance",
        message: "This document appears to satisfy HIPAA §164.312(a)(2)(i) requirements for unique user identification.",
        icon: CheckCircle,
        variant: "default" as const
      });
    }
    
    if (evidence.tags.includes("Access Control")) {
      insights.push({
        type: "suggestion", 
        message: "Recommend linking to Risk Assessment Question 12 regarding access controls.",
        icon: Link,
        variant: "secondary" as const
      });
    }
    
    if (evidence.version > 1) {
      insights.push({
        type: "info",
        message: "Document has been updated recently. Consider notifying relevant stakeholders.",
        icon: AlertCircle,
        variant: "outline" as const
      });
    }

    return insights;
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {evidence.fileName}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="history">Version History</TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Metadata */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Document Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Category</p>
                      <p className="font-medium">{evidence.category}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">File Size</p>
                      <p className="font-medium">{evidence.fileSize}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Version</p>
                      <p className="font-medium">v{evidence.version}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <Badge 
                        variant={evidence.status === "active" ? "default" : "secondary"}
                        className="capitalize"
                      >
                        {evidence.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <p className="text-muted-foreground text-sm">Uploaded By</p>
                    <div className="flex items-center gap-2 mt-1">
                      <User className="h-4 w-4" />
                      <span className="font-medium">{evidence.uploadedBy}</span>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-muted-foreground text-sm">Upload Date</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-4 w-4" />
                      <span className="font-medium">
                        {new Date(evidence.uploadDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-muted-foreground text-sm">HIPAA Section</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Shield className="h-4 w-4" />
                      <Badge variant="outline">{evidence.hipaaSection}</Badge>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-muted-foreground text-sm mb-2">Tags</p>
                    <div className="flex gap-2 flex-wrap">
                      {evidence.tags.map((tag, idx) => (
                        <Badge key={idx} variant="secondary" className="gap-1">
                          <Tag className="h-3 w-3" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button onClick={handleDownload} className="w-full justify-start gap-2">
                    <Download className="h-4 w-4" />
                    Download File
                  </Button>
                  
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Upload className="h-4 w-4" />
                    Replace / New Version
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={handleAssignToRisk}
                    className="w-full justify-start gap-2"
                  >
                    <Link className="h-4 w-4" />
                    Assign to Risk Assessment
                  </Button>
                  
                  <Separator />
                  
                  <Button 
                    variant="destructive" 
                    onClick={handleDelete}
                    className="w-full justify-start gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Linked Questions */}
            <div className="mt-6">
              <LinkedQuestions
                evidenceId={evidence.id}
                evidenceTitle={evidence.fileName}
                onQuestionSelect={(questionId) => {
                  // Handle question selection - could navigate to risk assessment
                  console.log('Selected question:', questionId);
                }}
                showSimilar={true}
                maxItems={5}
              />
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Version History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockVersionHistory.map((version, idx) => (
                    <div key={version.version} className="flex gap-4 p-4 rounded-lg border">
                      <div className="flex-shrink-0">
                        <Badge variant={idx === 0 ? "default" : "secondary"}>
                          v{version.version}
                        </Badge>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{version.changeNote}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {version.uploadedBy}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(version.uploadDate).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          {idx !== 0 && (
                            <Button variant="outline" size="sm">
                              Restore
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Audit Trail</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockAuditLog.map((log, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{log.action}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {log.user}
                          </span>
                          <span>{log.timestamp}</span>
                        </div>
                        {log.details && (
                          <p className="text-sm text-muted-foreground mt-1">{log.details}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  AI Insights & Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getAIInsights().map((insight, idx) => (
                    <div key={idx} className="flex gap-3 p-4 rounded-lg border">
                      <insight.icon className={`h-5 w-5 mt-0.5 ${
                        insight.type === 'compliance' ? 'text-green-600' :
                        insight.type === 'suggestion' ? 'text-blue-600' : 'text-orange-600'
                      }`} />
                      <div className="flex-1">
                        <p className="font-medium capitalize">{insight.type}</p>
                        <p className="text-muted-foreground mt-1">{insight.message}</p>
                        {insight.type === 'suggestion' && (
                          <Button variant="outline" size="sm" className="mt-2">
                            Apply Suggestion
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {getAIInsights().length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No AI insights available for this document.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};