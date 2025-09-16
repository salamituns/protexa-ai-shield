import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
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

// Mock audit log data
const auditLogs = [
  {
    id: "AL-2025001",
    timestamp: new Date("2025-01-15T14:30:00Z"),
    user: { name: "Sarah Johnson", role: "Compliance Officer", email: "sarah.johnson@company.com" },
    action: "Created Policy",
    entity: "Access Control Policy",
    entityType: "Policy Document",
    oldValue: null,
    newValue: "Initial policy document created",
    ipAddress: "192.168.1.45",
    deviceInfo: "Windows 11 - Chrome 120.0",
    hash: "sha256:a1b2c3d4e5f6...",
    verified: true
  },
  {
    id: "AL-2025002", 
    timestamp: new Date("2025-01-15T13:15:00Z"),
    user: { name: "Michael Chen", role: "IT Administrator", email: "michael.chen@company.com" },
    action: "Modified Assessment",
    entity: "HIPAA Risk Assessment Q1",
    entityType: "Risk Assessment",
    oldValue: "Score: 68%",
    newValue: "Score: 72%",
    ipAddress: "192.168.1.32",
    deviceInfo: "macOS Sonoma - Safari 17.2",
    hash: "sha256:b2c3d4e5f6g7...",
    verified: true
  },
  {
    id: "AL-2025003",
    timestamp: new Date("2025-01-15T12:45:00Z"),
    user: { name: "Emily Rodriguez", role: "Security Analyst", email: "emily.rodriguez@company.com" },
    action: "Deleted Evidence",
    entity: "Old_Training_Records.xlsx",
    entityType: "Evidence File",
    oldValue: "Training records for 2023",
    newValue: null,
    ipAddress: "192.168.1.89",
    deviceInfo: "Ubuntu 22.04 - Firefox 121.0",
    hash: "sha256:c3d4e5f6g7h8...",
    verified: true
  },
  {
    id: "AL-2025004",
    timestamp: new Date("2025-01-15T11:20:00Z"),
    user: { name: "David Park", role: "Admin", email: "david.park@company.com" },
    action: "Exported Report",
    entity: "Q4 Compliance Summary",
    entityType: "Report",
    oldValue: null,
    newValue: "PDF export requested",
    ipAddress: "192.168.1.15",
    deviceInfo: "Windows 11 - Edge 120.0",
    hash: "sha256:d4e5f6g7h8i9...",
    verified: true
  },
  {
    id: "AL-2025005",
    timestamp: new Date("2025-01-15T10:30:00Z"),
    user: { name: "Lisa Wang", role: "Compliance Officer", email: "lisa.wang@company.com" },
    action: "User Login",
    entity: "Dashboard",
    entityType: "System Access",
    oldValue: null,
    newValue: "Successful authentication",
    ipAddress: "192.168.1.67",
    deviceInfo: "Windows 11 - Chrome 120.0",
    hash: "sha256:e5f6g7h8i9j0...",
    verified: true
  }
];

const actionIcons = {
  "Created Policy": Plus,
  "Modified Assessment": Edit,
  "Deleted Evidence": Trash2,
  "Exported Report": Download,
  "User Login": User
};

const actionColors = {
  "Created Policy": "bg-green-100 text-green-800 border-green-200",
  "Modified Assessment": "bg-yellow-100 text-yellow-800 border-yellow-200", 
  "Deleted Evidence": "bg-red-100 text-red-800 border-red-200",
  "Exported Report": "bg-blue-100 text-blue-800 border-blue-200",
  "User Login": "bg-purple-100 text-purple-800 border-purple-200"
};

export default function AuditLogs() {
  const [selectedLog, setSelectedLog] = useState<typeof auditLogs[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [userFilter, setUserFilter] = useState<string>("all");
  const [entityFilter, setEntityFilter] = useState<string>("all");

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = searchQuery === "" || 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entity.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesUser = userFilter === "all" || log.user.email === userFilter;
    const matchesEntity = entityFilter === "all" || log.entityType === entityFilter;
    
    return matchesSearch && matchesAction && matchesUser && matchesEntity;
  });

  const ActionIcon = selectedLog ? actionIcons[selectedLog.action as keyof typeof actionIcons] || FileText : FileText;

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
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
                {Object.keys(actionIcons).map(action => (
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
                {Array.from(new Set(auditLogs.map(log => log.user.email))).map(email => (
                  <SelectItem key={email} value={email}>{email}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Entity Filter */}
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by entity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Entities</SelectItem>
                {Array.from(new Set(auditLogs.map(log => log.entityType))).map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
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
            Showing {filteredLogs.length} of {auditLogs.length} log entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const Icon = actionIcons[log.action as keyof typeof actionIcons] || FileText;
                return (
                  <TableRow key={log.id} className="hover:bg-muted/50">
                    <TableCell className="font-mono text-sm">
                      {format(log.timestamp, "MMM dd, yyyy HH:mm:ss")}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{log.user.name}</div>
                        <div className="text-sm text-muted-foreground">{log.user.role}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <Badge 
                          variant="outline" 
                          className={actionColors[log.action as keyof typeof actionColors]}
                        >
                          {log.action}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{log.entity}</div>
                        <div className="text-sm text-muted-foreground">{log.entityType}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{log.ipAddress}</TableCell>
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
                              <ActionIcon className="h-5 w-5" />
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
                                    <p className="font-mono">{format(selectedLog.timestamp, "PPP pp")}</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Log ID:</span>
                                    <p className="font-mono">{selectedLog.id}</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">User:</span>
                                    <p>{selectedLog.user.name} ({selectedLog.user.role})</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Email:</span>
                                    <p>{selectedLog.user.email}</p>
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
                                      className={`ml-2 ${actionColors[selectedLog.action as keyof typeof actionColors]}`}
                                    >
                                      {selectedLog.action}
                                    </Badge>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Entity:</span>
                                    <p>{selectedLog.entity} ({selectedLog.entityType})</p>
                                  </div>
                                  {selectedLog.oldValue && (
                                    <div>
                                      <span className="font-medium text-muted-foreground">Old Value:</span>
                                      <p className="mt-1 p-2 bg-red-50 border border-red-200 rounded font-mono text-xs">
                                        {selectedLog.oldValue}
                                      </p>
                                    </div>
                                  )}
                                  {selectedLog.newValue && (
                                    <div>
                                      <span className="font-medium text-muted-foreground">New Value:</span>
                                      <p className="mt-1 p-2 bg-green-50 border border-green-200 rounded font-mono text-xs">
                                        {selectedLog.newValue}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Technical Details */}
                              <div className="space-y-4">
                                <h3 className="font-semibold text-base">Technical Details</h3>
                                <div className="grid grid-cols-1 gap-3 text-sm">
                                  <div>
                                    <span className="font-medium text-muted-foreground">IP Address:</span>
                                    <p className="font-mono">{selectedLog.ipAddress}</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Device Info:</span>
                                    <p className="font-mono">{selectedLog.deviceInfo}</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Cryptographic Hash:</span>
                                    <p className="font-mono text-xs break-all bg-muted p-2 rounded">
                                      {selectedLog.hash}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Integrity Status */}
                              <div className="space-y-4">
                                <h3 className="font-semibold text-base">Integrity Verification</h3>
                                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded">
                                  <Lock className="h-5 w-5 text-green-600" />
                                  <div>
                                    <p className="font-medium text-green-800">Verified & Immutable</p>
                                    <p className="text-sm text-green-700">This log entry has been cryptographically verified and cannot be tampered with.</p>
                                  </div>
                                </div>
                              </div>

                              {/* Raw JSON View */}
                              <div className="space-y-4">
                                <h3 className="font-semibold text-base">Raw Log Data (JSON)</h3>
                                <pre className="text-xs bg-muted p-4 rounded overflow-auto font-mono max-h-48">
{JSON.stringify(selectedLog, null, 2)}
                                </pre>
                              </div>
                            </div>
                          )}
                        </SheetContent>
                      </Sheet>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}