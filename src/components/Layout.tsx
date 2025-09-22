import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { UserMenu } from "@/components/UserMenu";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export const Layout = ({ children, title, subtitle }: LayoutProps) => {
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
                <h1 className="text-2xl font-light tracking-tight">{title}</h1>
                {subtitle && (
                  <p className="text-sm text-muted-foreground font-light">{subtitle}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="relative rounded-full h-10 w-10 p-0">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
              </Button>
              
              <div className="pl-4 border-l border-border/50">
                <UserMenu />
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-8 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};