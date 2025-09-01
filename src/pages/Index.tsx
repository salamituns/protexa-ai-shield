import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ComplianceScore } from "@/components/ComplianceScore";
import { RiskCard, RiskLevel } from "@/components/RiskCard";
import { QuickActions } from "@/components/QuickActions";
import { RecentActivity } from "@/components/RecentActivity";
import { Bell, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// Mock data for dashboard
const riskItems = [
  {
    title: "Encryption at Rest Not Implemented",
    description: "Database servers lack proper encryption for stored PHI data",
    riskLevel: "critical" as RiskLevel,
    dueDate: "Jan 15, 2024",
    category: "Technical Safeguards",
    actionRequired: true
  },
  {
    title: "Staff Training Overdue",
    description: "5 employees need HIPAA security training completion",
    riskLevel: "high" as RiskLevel,
    dueDate: "Jan 20, 2024", 
    category: "Administrative",
    actionRequired: true
  },
  {
    title: "Audit Logs Configuration",
    description: "System access logging requires minor adjustments",
    riskLevel: "medium" as RiskLevel,
    dueDate: "Feb 1, 2024",
    category: "Technical Safeguards",
    actionRequired: false
  },
  {
    title: "Physical Access Controls",
    description: "Server room access policies are up to date",
    riskLevel: "compliant" as RiskLevel,
    category: "Physical Safeguards",
    actionRequired: false
  }
];

const Index = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <header className="h-16 border-b bg-card flex items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-muted" />
              <div>
                <h1 className="text-xl font-semibold">Compliance Dashboard</h1>
                <p className="text-sm text-muted-foreground">Monitor your HIPAA compliance status</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full"></span>
              </Button>
              
              <div className="flex items-center gap-2 pl-3 border-l">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    JD
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <div className="text-sm font-medium">John Doe</div>
                  <div className="text-xs text-muted-foreground">Compliance Officer</div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6 space-y-6 overflow-auto">
            {/* Top Row - Compliance Score & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ComplianceScore 
                  score={78} 
                  trend="up" 
                  lastUpdated="2 hours ago"
                />
              </div>
              <div>
                <QuickActions />
              </div>
            </div>

            {/* Risk Issues Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Risk Issues</h2>
                  <p className="text-sm text-muted-foreground">
                    Items requiring attention to maintain compliance
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  View All Issues
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {riskItems.map((item, index) => (
                  <RiskCard key={index} {...item} />
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <RecentActivity />
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Upcoming Deadlines</h3>
                  <div className="space-y-3">
                    <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-sm">Risk Assessment Review</h4>
                          <p className="text-xs text-muted-foreground">Administrative Safeguards evaluation</p>
                        </div>
                        <span className="text-xs font-medium text-warning">3 days</span>
                      </div>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-sm">Policy Update</h4>
                          <p className="text-xs text-muted-foreground">Incident Response Plan v3.0</p>
                        </div>
                        <span className="text-xs font-medium text-accent">7 days</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Index;
