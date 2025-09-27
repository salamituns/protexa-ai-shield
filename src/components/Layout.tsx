import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { UserMenu } from "@/components/UserMenu";
import { GlobalSearch } from "@/components/GlobalSearch";
import { CopilotChat } from "@/components/CopilotChat";
import { Bell, MessageSquare, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactNode, useState, useEffect, useRef } from "react";

interface LayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export const Layout = ({ children, title, subtitle }: LayoutProps) => {
  const [showSearch, setShowSearch] = useState(false);
  const [showCopilot, setShowCopilot] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const copilotRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false);
      }
      if (copilotRef.current && !copilotRef.current.contains(event.target as Node)) {
        setShowCopilot(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
              {/* Global Search */}
              <div ref={searchRef} className="relative">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowSearch(!showSearch)}
                  className="gap-2"
                >
                  <Search className="h-4 w-4" />
                  Search
                </Button>
                {showSearch && (
                  <div className="absolute top-full right-0 mt-2 w-96 z-50">
                    <GlobalSearch 
                      onResultClick={(result) => {
                        console.log('Search result clicked:', result);
                        setShowSearch(false);
                        // Navigate to result URL
                        window.location.href = result.url;
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Copilot Chat */}
              <div ref={copilotRef} className="relative">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowCopilot(!showCopilot)}
                  className="gap-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  Copilot
                </Button>
                {showCopilot && (
                  <div className="absolute top-full right-0 mt-2 w-96 h-96 z-50">
                    <CopilotChat 
                      onSourceClick={(source) => {
                        console.log('Copilot source clicked:', source);
                        setShowCopilot(false);
                        // Navigate to source URL
                        window.location.href = source.url;
                      }}
                    />
                  </div>
                )}
              </div>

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