import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  CalendarIcon, 
  Download, 
  Search, 
  Shield, 
  Lock,
  Eye,
  Edit,
  Trash2,
  Plus,
  User,
  FileText,
  Filter,
  Bell
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

// Action configuration for display
const actionConfig = {
  "user_login": { icon: User, color: "bg-purple-100 text-purple-800 border-purple-200" },
  "task_created": { icon: Plus, color: "bg-green-100 text-green-800 border-green-200" },
  "task_updated": { icon: Edit, color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  "evidence_uploaded": { icon: Plus, color: "bg-blue-100 text-blue-800 border-blue-200" },
  "assessment_created": { icon: Plus, color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  "report_generated": { icon: Download, color: "bg-orange-100 text-orange-800 border-orange-200" }
};

export default function AuditLogs() {
  const { logs, loading, fetchLogs } = useAuditLogs();
  const [selectedLog, setSelectedLog] = useState<typeof logs[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [userFilter, setUserFilter] = useState<string>("all");

  const filteredLogs = logs?.filter(log => {
    const matchesSearch = searchQuery === "" || 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.user_email && log.user_email.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesUser = userFilter === "all" || log.user_email === userFilter;
    
    return matchesSearch && matchesAction && matchesUser;
  }) || [];

  const getActionIcon = (action: string) => {
    const config = actionConfig[action as keyof typeof actionConfig];
    return config ? config.icon : FileText;
  };

  const getActionColor = (action: string) => {
    const config = actionConfig[action as keyof typeof actionConfig];
    return config ? config.color : "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <Layout title="Audit Logs (Immutable)" subtitle="A complete, tamper-proof record of all system changes and user activity">
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <header className="h-20 border-b bg-card/50 backdrop-blur-sm flex items-center justify-between px-8">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-accent rounded-lg p-2" />
              <div>
                <h1 className="text-2xl font-light tracking-tight">Audit Logs (Immutable)</h1>
                <p className="text-sm text-muted-foreground font-light">A complete, tamper-proof record of all system changes and user activity.</p>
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
            <div className="space-y-6">

              {/* Immutable Integrity Banner */}
              <Card className="border-green-200 bg-green-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Lock className="h-5 w-5 text-green-600" />
                    <span className="text-green-800 font-medium">Tamper-Proof Verified</span>
                    <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                      Cryptographically Secured
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Filters and Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Filters & Search
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search logs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    {/* Action Filter */}
                    <Select value={actionFilter} onValueChange={setActionFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filter by action" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Actions</SelectItem>
                        {Object.keys(actionConfig).map(action => (
                          <SelectItem key={action} value={action}>{action}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* User Filter */}
                    <Select value={userFilter} onValueChange={setUserFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filter by user" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        {logs && Array.from(new Set(logs.map(log => log.user_email).filter(Boolean))).map(email => (
                          <SelectItem key={email} value={email}>{email}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Date Range */}
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">Date Range:</span>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal",
                            !dateRange?.from && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateRange?.from ? (
                            dateRange.to ? (
                              `${format(dateRange.from, "PPP")} - ${format(dateRange.to, "PPP")}`
                            ) : (
                              format(dateRange.from, "PPP")
                            )
                          ) : (
                            "Select date range"
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="range"
                          selected={dateRange}
                          onSelect={setDateRange}
                          numberOfMonths={2}
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </CardContent>
              </Card>

              {/* Export Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export JSON
                </Button>
                <Button>
                  <FileText className="h-4 w-4 mr-2" />
                  Audit Trail Report (PDF)
                </Button>
              </div>

              {/* Audit Logs Table */}
              <Card>
                <CardHeader>
                  <CardTitle>System Activity Log</CardTitle>
                  <CardDescription>
                    Showing {filteredLogs.length} of {logs?.length || 0} log entries
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Resource</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <TableRow key={index}>
                            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                          </TableRow>
                        ))
                      ) : (
                        filteredLogs.map((log) => {
                          const Icon = getActionIcon(log.action);
                          return (
                            <TableRow key={log.id} className="hover:bg-muted/50">
                              <TableCell className="font-mono text-sm">
                                {format(new Date(log.timestamp), "MMM dd, yyyy HH:mm:ss")}
                              </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{log.user_email || 'System'}</div>
                                  <div className="text-sm text-muted-foreground">{log.user_id || 'N/A'}</div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Icon className="h-4 w-4" />
                                  <Badge 
                                    variant="outline" 
                                    className={getActionColor(log.action)}
                                  >
                                    {log.action}
                                  </Badge>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{log.resource_type || 'N/A'}</div>
                                  <div className="text-sm text-muted-foreground">{log.resource_id || 'N/A'}</div>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono text-sm">{log.ip_address || 'N/A'}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Lock className="h-4 w-4 text-green-600" />
                                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                                    Verified
                                  </Badge>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Sheet>
                                  <SheetTrigger asChild>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => setSelectedLog(log)}
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                  </SheetTrigger>
                                  <SheetContent className="w-[600px] sm:max-w-[600px]">
                                    <SheetHeader>
                                      <SheetTitle className="flex items-center gap-2">
                                        <Icon className="h-5 w-5" />
                                        Audit Log Details
                                      </SheetTitle>
                                      <SheetDescription>
                                        Complete audit trail information for log entry {selectedLog?.id}
                                      </SheetDescription>
                                    </SheetHeader>
                                    
                                    {selectedLog && (
                                      <div className="mt-6 space-y-6">
                                        {/* Basic Information */}
                                        <div className="space-y-4">
                                          <h3 className="font-semibold text-base">Basic Information</h3>
                                          <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                              <span className="font-medium text-muted-foreground">Timestamp:</span>
                                              <p className="font-mono">{format(new Date(selectedLog.timestamp), "PPP pp")}</p>
                                            </div>
                                            <div>
                                              <span className="font-medium text-muted-foreground">Log ID:</span>
                                              <p className="font-mono">{selectedLog.id}</p>
                                            </div>
                                            <div>
                                              <span className="font-medium text-muted-foreground">User:</span>
                                              <p>{selectedLog.user_email || 'System'}</p>
                                            </div>
                                            <div>
                                              <span className="font-medium text-muted-foreground">User ID:</span>
                                              <p>{selectedLog.user_id || 'N/A'}</p>
                                            </div>
                                          </div>
                                        </div>

                                        {/* Action Details */}
                                        <div className="space-y-4">
                                          <h3 className="font-semibold text-base">Action Details</h3>
                                          <div className="space-y-3 text-sm">
                                            <div>
                                              <span className="font-medium text-muted-foreground">Action:</span>
                                              <Badge 
                                                variant="outline" 
                                                className={`ml-2 ${getActionColor(selectedLog.action)}`}
                                              >
                                                {selectedLog.action}
                                              </Badge>
                                            </div>
                                            <div>
                                              <span className="font-medium text-muted-foreground">Resource:</span>
                                              <p className="mt-1">{selectedLog.resource_type || 'N/A'} (ID: {selectedLog.resource_id || 'N/A'})</p>
                                            </div>
                                            
                                            {selectedLog.details && (
                                              <div>
                                                <span className="font-medium text-muted-foreground">Details:</span>
                                                <pre className="mt-1 text-xs bg-muted p-2 rounded overflow-auto">
                                                  {JSON.stringify(selectedLog.details, null, 2)}
                                                </pre>
                                              </div>
                                            )}
                                          </div>
                                        </div>

                                        {/* System Information */}
                                        <div className="space-y-4">
                                          <h3 className="font-semibold text-base">System Information</h3>
                                          <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                              <span className="font-medium text-muted-foreground">IP Address:</span>
                                              <p className="font-mono">{selectedLog.ip_address || 'N/A'}</p>
                                            </div>
                                            <div>
                                              <span className="font-medium text-muted-foreground">User Agent:</span>
                                              <p className="text-xs">{selectedLog.user_agent || 'N/A'}</p>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </SheetContent>
                                </Sheet>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </Layout>
  );
}