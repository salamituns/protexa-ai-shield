import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Bell, Plus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportsList } from "@/components/ReportsList";
import { ReportWizard } from "@/components/ReportWizard";
import { ReportViewer } from "@/components/ReportViewer";
import { ExecutiveSummary } from "@/components/ExecutiveSummary";

// Mock data for reports
const mockReports = [
  {
    id: "1",
    name: "HIPAA Risk Assessment Q3 2025",
    type: "Assessment",
    createdOn: "09/12/25",
    createdBy: "John Doe",
    status: "Completed",
    score: 74,
    categories: {
      administrative: 68,
      physical: 59,
      technical: 88
    }
  },
  {
    id: "2", 
    name: "HIPAA Compliance Executive Summary",
    type: "Executive",
    createdOn: "09/01/25",
    createdBy: "Jane Smith",
    status: "Completed",
    score: 78,
    categories: {
      administrative: 75,
      physical: 72,
      technical: 85
    }
  },
  {
    id: "3",
    name: "Security Safeguards Review",
    type: "Technical", 
    createdOn: "08/15/25",
    createdBy: "Mike Johnson",
    status: "Completed",
    score: 82,
    categories: {
      administrative: 80,
      physical: 78,
      technical: 88
    }
  }
];

export default function Reports() {
  const [showWizard, setShowWizard] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("repository");

  const handleStartNewReport = () => {
    setShowWizard(true);
    setActiveTab("wizard");
  };

  const handleViewReport = (reportId: string) => {
    setSelectedReport(reportId);
    setActiveTab("viewer");
  };

  const handleWizardComplete = () => {
    setShowWizard(false);
    setActiveTab("repository");
  };

  const selectedReportData = mockReports.find(r => r.id === selectedReport);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-20 border-b bg-card/50 backdrop-blur-sm flex items-center justify-between px-8">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-accent rounded-lg p-2" />
              <div>
                <h1 className="text-2xl font-light tracking-tight">Automated Reports</h1>
                <p className="text-sm text-muted-foreground font-light">Generate audit-ready compliance reports</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={handleStartNewReport}
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                Generate New Report
              </Button>
              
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
          <main className="flex-1 p-8 overflow-auto bg-background">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="repository">Reports Repository</TabsTrigger>
                <TabsTrigger value="executive">Executive Summary</TabsTrigger>
                <TabsTrigger value="wizard" disabled={!showWizard}>Report Wizard</TabsTrigger>
                <TabsTrigger value="viewer" disabled={!selectedReport}>Report Viewer</TabsTrigger>
              </TabsList>

              <TabsContent value="repository" className="mt-8">
                <ReportsList 
                  reports={mockReports} 
                  onViewReport={handleViewReport}
                />
              </TabsContent>

              <TabsContent value="executive" className="mt-8">
                <ExecutiveSummary score={78} />
              </TabsContent>

              <TabsContent value="wizard" className="mt-8">
                {showWizard && (
                  <ReportWizard onComplete={handleWizardComplete} />
                )}
              </TabsContent>

              <TabsContent value="viewer" className="mt-8">
                {selectedReportData && (
                  <ReportViewer report={selectedReportData} />
                )}
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}