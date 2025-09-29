import { NavLink, useLocation } from "react-router-dom";
import { 
  Shield, 
  LayoutDashboard, 
  FileCheck, 
  FolderOpen, 
  CheckSquare, 
  BarChart3, 
  ScrollText, 
  Settings,
  Users,
} from "lucide-react";
import protexaLogo from "@/assets/protexa-logo.png";
import { useAuth } from "@/hooks/useAuth";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Risk Assessments", 
    url: "/risk-assessments",
    icon: FileCheck,
  },
  {
    title: "Evidence Management",
    url: "/evidence-management", 
    icon: FolderOpen,
  },
  {
    title: "Reports & Analytics",
    url: "/reports",
    icon: BarChart3,
  },
  {
    title: "Tasks & Deadlines",
    url: "/tasks",
    icon: CheckSquare,
  },
  {
    title: "Audit Logs",
    url: "/audit-logs", 
    icon: ScrollText,
  }
];

const settingsItems = [
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  }
];

export function AppSidebar() {
  const location = useLocation();
  const { isAdmin } = useAuth();
  const currentPath = location.pathname;

  const adminItems = [
    {
      title: "User Management",
      url: "/user-management",
      icon: Users,
    }
  ];

  return (
    <Sidebar className="border-r border-sidebar-border bg-sidebar-background">
      <SidebarContent className="p-0">
        {/* Header with Logo */}
        <div className="p-8 border-b border-sidebar-border/50">
          <div className="flex items-center gap-4">
            <img 
              src={protexaLogo} 
              alt="Protexa" 
              className="w-8 h-8"
            />
            <div>
              <h2 className="text-xl font-light tracking-tight text-sidebar-foreground">Protexa</h2>
              <p className="text-xs text-sidebar-foreground/60 font-light">HIPAA Compliance Suite</p>
            </div>
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 px-6 py-6">
          {/* Main Navigation */}
          <SidebarGroup className="pb-8">
            <SidebarGroupLabel className="text-xs font-medium text-sidebar-foreground/50 mb-4 uppercase tracking-wider">
              Overview
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton 
                      asChild
                      className={cn(
                        "w-full justify-start gap-4 px-4 py-3 rounded-xl hover:bg-sidebar-accent transition-all duration-200 font-light",
                        currentPath === item.url && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      )}
                    >
                      <NavLink to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span className="text-sm">{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Admin Section */}
          {isAdmin() && (
            <SidebarGroup className="pb-8">
              <SidebarGroupLabel className="text-xs font-medium text-sidebar-foreground/50 mb-4 uppercase tracking-wider">
                Administration
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {adminItems.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton 
                        asChild
                        className={cn(
                          "w-full justify-start gap-4 px-4 py-3 rounded-xl hover:bg-sidebar-accent transition-all duration-200 font-light",
                          currentPath === item.url && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        )}
                      >
                        <NavLink to={item.url}>
                          <item.icon className="h-4 w-4" />
                          <span className="text-sm">{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {/* Settings */}
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-medium text-sidebar-foreground/50 mb-4 uppercase tracking-wider">
              System
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {settingsItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton 
                      asChild
                      className={cn(
                        "w-full justify-start gap-4 px-4 py-3 rounded-xl hover:bg-sidebar-accent transition-all duration-200 font-light",
                        currentPath === item.url && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      )}
                    >
                      <NavLink to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span className="text-sm">{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}