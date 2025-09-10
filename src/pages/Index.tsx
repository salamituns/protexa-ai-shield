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
          <header className="h-20 border-b bg-card/50 backdrop-blur-sm flex items-center justify-between px-8">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-accent rounded-lg p-2" />
              <div>
                <h1 className="text-2xl font-light tracking-tight">Dashboard</h1>
                <p className="text-sm text-muted-foreground font-light">HIPAA Compliance Overview</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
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
          <main className="flex-1 p-8 space-y-8 overflow-auto bg-background">
            {/* Top Row - Compliance Score & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-light tracking-tight text-foreground">Risk Assessment</h2>
                  <p className="text-sm text-muted-foreground font-light mt-1">
                    Items requiring attention to maintain compliance
                  </p>
                </div>
                <Button variant="outline" size="sm" className="font-light">
                  View All
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {riskItems.map((item, index) => (
                  <RiskCard key={index} {...item} />
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <RecentActivity />
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-light tracking-tight text-foreground mb-4">Upcoming Deadlines</h3>
                  <div className="space-y-4">
                    <div className="p-6 rounded-xl bg-card border border-border/50 hover:shadow-sm transition-all duration-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-sm">Risk Assessment Review</h4>
                          <p className="text-xs text-muted-foreground font-light mt-1">Administrative Safeguards evaluation</p>
                        </div>
                        <span className="text-xs font-medium text-warning bg-warning/10 px-2 py-1 rounded-full">3 days</span>
                      </div>
                    </div>
                    
                    <div className="p-6 rounded-xl bg-card border border-border/50 hover:shadow-sm transition-all duration-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-sm">Policy Update</h4>
                          <p className="text-xs text-muted-foreground font-light mt-1">Incident Response Plan v3.0</p>
                        </div>
                        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">7 days</span>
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
