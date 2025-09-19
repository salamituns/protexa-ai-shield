import { useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  Lock, 
  Users, 
  Key, 
  Mail, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  EyeOff,
  Smartphone,
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  Monitor
} from "lucide-react";

const UserAuth = () => {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("");

  // Sample data
  const users = [
    { 
      id: 1, 
      name: "John Doe", 
      email: "john@protexa.com", 
      role: "Admin", 
      status: "Active", 
      lastLogin: "2024-01-15 14:30", 
      ip: "192.168.1.100",
      mfaEnabled: true 
    },
    { 
      id: 2, 
      name: "Jane Smith", 
      email: "jane@protexa.com", 
      role: "Compliance Officer", 
      status: "Active", 
      lastLogin: "2024-01-14 09:15", 
      ip: "192.168.1.101",
      mfaEnabled: true 
    },
    { 
      id: 3, 
      name: "Mike Johnson", 
      email: "mike@protexa.com", 
      role: "Staff", 
      status: "Inactive", 
      lastLogin: "2024-01-10 16:45", 
      ip: "192.168.1.102",
      mfaEnabled: false 
    },
    { 
      id: 4, 
      name: "Sarah Connor", 
      email: "sarah@auditor.com", 
      role: "Auditor", 
      status: "Active", 
      lastLogin: "2024-01-13 11:20", 
      ip: "203.0.113.45",
      mfaEnabled: true 
    },
  ];

  const roles = [
    { name: "Admin", description: "Full system control and management", color: "default" },
    { name: "Compliance Officer", description: "Manage compliance workflows and oversight", color: "secondary" },
    { name: "Staff", description: "Limited access to assigned tasks and evidence", color: "outline" },
    { name: "Auditor", description: "Read-only access for audit purposes", color: "secondary" },
  ];

  const permissions = {
    "Dashboard": { Admin: true, "Compliance Officer": true, Staff: true, Auditor: true },
    "Risk Assessments": { Admin: true, "Compliance Officer": true, Staff: false, Auditor: true },
    "Evidence Management": { Admin: true, "Compliance Officer": true, Staff: true, Auditor: true },
    "Reports": { Admin: true, "Compliance Officer": true, Staff: false, Auditor: true },
    "Tasks & Deadlines": { Admin: true, "Compliance Officer": true, Staff: true, Auditor: false },
    "Audit Logs": { Admin: true, "Compliance Officer": true, Staff: false, Auditor: true },
    "Settings": { Admin: true, "Compliance Officer": false, Staff: false, Auditor: false },
    "User Management": { Admin: true, "Compliance Officer": false, Staff: false, Auditor: false },
  };

  const sessions = [
    { device: "Chrome on Windows", ip: "192.168.1.100", location: "New York, US", lastActive: "Active now", status: "current" },
    { device: "Safari on macOS", ip: "192.168.1.105", location: "New York, US", lastActive: "2 hours ago", status: "active" },
    { device: "Chrome on Android", ip: "203.0.113.12", location: "Boston, US", lastActive: "1 day ago", status: "expired" },
  ];

  const handleLogin = () => {
    toast({
      title: "Login Successful",
      description: "Welcome back to Protexa!",
    });
  };

  const handleSignup = () => {
    toast({
      title: "Account Created",
      description: "Please check your email to verify your account.",
    });
  };

  const handleInviteUser = () => {
    if (!newUserEmail || !newUserRole) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "User Invited",
      description: `Invitation sent to ${newUserEmail}`,
    });
    setIsInviteDialogOpen(false);
    setNewUserEmail("");
    setNewUserRole("");
  };

  const handleResetPassword = (userEmail: string) => {
    toast({
      title: "Password Reset",
      description: `Password reset link sent to ${userEmail}`,
    });
  };

  const handleToggleMFA = (userName: string, enabled: boolean) => {
    toast({
      title: `MFA ${enabled ? 'Enabled' : 'Disabled'}`,
      description: `Multi-factor authentication ${enabled ? 'enabled' : 'disabled'} for ${userName}`,
    });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-8">
            {/* Page Header */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-3xl font-bold text-foreground">User Authentication & Access Control</h1>
                  <p className="text-muted-foreground">
                    Secure login and role-based access management.
                  </p>
                </div>
              </div>
            </div>

            {/* Auth & RBAC Content */}
            <Tabs defaultValue="authentication" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="authentication" className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Authentication
                </TabsTrigger>
                <TabsTrigger value="roles" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Roles & Permissions
                </TabsTrigger>
                <TabsTrigger value="users" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  User Management
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  Security Settings
                </TabsTrigger>
              </TabsList>

              {/* Authentication Section */}
              <TabsContent value="authentication" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Login Form */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lock className="h-5 w-5" />
                        Login
                      </CardTitle>
                      <CardDescription>Secure access to your Protexa account</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="loginEmail">Email Address</Label>
                        <Input id="loginEmail" type="email" placeholder="user@protexa.com" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="loginPassword">Password</Label>
                        <div className="relative">
                          <Input 
                            id="loginPassword" 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="mfaCode">MFA Code (if enabled)</Label>
                        <Input id="mfaCode" placeholder="123456" maxLength={6} />
                      </div>
                      <Button onClick={handleLogin} className="w-full">
                        <Shield className="h-4 w-4 mr-2" />
                        Secure Login
                      </Button>
                      <Button variant="link" className="w-full">
                        Forgot Password?
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Signup Form */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Create Account
                      </CardTitle>
                      <CardDescription>Join your organization's Protexa workspace</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name</Label>
                          <Input id="firstName" placeholder="John" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input id="lastName" placeholder="Doe" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signupEmail">Email Address</Label>
                        <Input id="signupEmail" type="email" placeholder="user@protexa.com" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signupPassword">Password</Label>
                        <div className="relative">
                          <Input 
                            id="signupPassword" 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <div className="relative">
                          <Input 
                            id="confirmPassword" 
                            type={showConfirmPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      <Button onClick={handleSignup} className="w-full">
                        <Shield className="h-4 w-4 mr-2" />
                        Create Secure Account
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Session Security */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Monitor className="h-5 w-5" />
                      Active Sessions
                    </CardTitle>
                    <CardDescription>Monitor and manage your active login sessions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {sessions.map((session, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <Monitor className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{session.device}</p>
                              <p className="text-sm text-muted-foreground">
                                {session.ip} • {session.location}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-sm">{session.lastActive}</p>
                              <Badge variant={session.status === 'current' ? 'default' : session.status === 'active' ? 'secondary' : 'outline'}>
                                {session.status}
                              </Badge>
                            </div>
                            {session.status !== 'current' && (
                              <Button variant="outline" size="sm">
                                Revoke
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Roles & Permissions */}
              <TabsContent value="roles" className="space-y-6">
                {/* Roles Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle>User Roles</CardTitle>
                    <CardDescription>Defined roles and their access levels</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {roles.map((role) => (
                        <Card key={role.name} className="p-4">
                          <div className="space-y-2">
                            <Badge variant={role.color as any}>{role.name}</Badge>
                            <p className="text-sm text-muted-foreground">{role.description}</p>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Permissions Matrix */}
                <Card>
                  <CardHeader>
                    <CardTitle>Permissions Matrix</CardTitle>
                    <CardDescription>Feature access rights by role</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Feature</TableHead>
                          <TableHead className="text-center">Admin</TableHead>
                          <TableHead className="text-center">Compliance Officer</TableHead>
                          <TableHead className="text-center">Staff</TableHead>
                          <TableHead className="text-center">Auditor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(permissions).map(([feature, roleAccess]) => (
                          <TableRow key={feature}>
                            <TableCell className="font-medium">{feature}</TableCell>
                            {Object.entries(roleAccess).map(([role, hasAccess]) => (
                              <TableCell key={role} className="text-center">
                                {hasAccess ? (
                                  <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                                ) : (
                                  <div className="w-5 h-5 mx-auto" />
                                )}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* User Management */}
              <TabsContent value="users" className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>User Management</CardTitle>
                      <CardDescription>Manage users and their access permissions</CardDescription>
                    </div>
                    <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="h-4 w-4 mr-2" />
                          Invite User
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Invite New User</DialogTitle>
                          <DialogDescription>
                            Send a secure invitation to a new team member
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="inviteEmail">Email Address</Label>
                            <Input 
                              id="inviteEmail" 
                              type="email" 
                              placeholder="user@protexa.com"
                              value={newUserEmail}
                              onChange={(e) => setNewUserEmail(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="inviteRole">Assign Role</Label>
                            <Select value={newUserRole} onValueChange={setNewUserRole}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="compliance">Compliance Officer</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                                <SelectItem value="auditor">Auditor (Read-only)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">
                              The user will receive a secure invitation link and can set their own password upon first login.
                            </p>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleInviteUser}>
                            <Mail className="h-4 w-4 mr-2" />
                            Send Invitation
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Last Login</TableHead>
                          <TableHead>MFA</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                              <Badge variant={user.role === 'Admin' ? 'default' : 'secondary'}>
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={user.status === 'Active' ? 'default' : 'secondary'}>
                                {user.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              <div>{user.lastLogin}</div>
                              <div className="text-muted-foreground">{user.ip}</div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {user.mfaEnabled ? (
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                ) : (
                                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                                )}
                                <span className="text-sm">
                                  {user.mfaEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" onClick={() => handleResetPassword(user.email)}>
                                  <Key className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Deactivate User</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to deactivate {user.name}? This will revoke their access to the system.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction>Deactivate</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Settings */}
              <TabsContent value="security" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* MFA Settings */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Smartphone className="h-5 w-5" />
                        Multi-Factor Authentication
                      </CardTitle>
                      <CardDescription>Enhanced security for all users</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Enforce MFA for All Users</Label>
                          <p className="text-sm text-muted-foreground">Require MFA for account access</p>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>MFA Grace Period</Label>
                          <p className="text-sm text-muted-foreground">Allow 7 days to set up MFA</p>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <Separator />
                      <div className="space-y-2">
                        <Label>Supported MFA Methods</Label>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Authenticator Apps (TOTP)</span>
                            <Badge variant="default">Enabled</Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">SMS Text Messages</span>
                            <Badge variant="secondary">Available</Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Email Codes</span>
                            <Badge variant="secondary">Available</Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Password Policy */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Key className="h-5 w-5" />
                        Password Policy
                      </CardTitle>
                      <CardDescription>Password requirements and expiration</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="minLength">Minimum Length</Label>
                        <Select defaultValue="12">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="8">8 characters</SelectItem>
                            <SelectItem value="10">10 characters</SelectItem>
                            <SelectItem value="12">12 characters</SelectItem>
                            <SelectItem value="16">16 characters</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Require Uppercase Letters</Label>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Require Numbers</Label>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Require Special Characters</Label>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <Separator />
                      <div className="space-y-2">
                        <Label htmlFor="expiry">Password Expiry</Label>
                        <Select defaultValue="90">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="30">30 days</SelectItem>
                            <SelectItem value="60">60 days</SelectItem>
                            <SelectItem value="90">90 days</SelectItem>
                            <SelectItem value="180">180 days</SelectItem>
                            <SelectItem value="never">Never expire</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Session Management */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Session Management
                    </CardTitle>
                    <CardDescription>Control user session behavior and timeouts</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="sessionTimeout">Auto-logout Timeout</Label>
                        <Select defaultValue="15">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 minutes</SelectItem>
                            <SelectItem value="15">15 minutes</SelectItem>
                            <SelectItem value="30">30 minutes</SelectItem>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="120">2 hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="concurrentSessions">Max Concurrent Sessions</Label>
                        <Select defaultValue="3">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 session</SelectItem>
                            <SelectItem value="2">2 sessions</SelectItem>
                            <SelectItem value="3">3 sessions</SelectItem>
                            <SelectItem value="5">5 sessions</SelectItem>
                            <SelectItem value="unlimited">Unlimited</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Remember Login Sessions</Label>
                        <p className="text-sm text-muted-foreground">Allow "Remember me" option</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </CardContent>
                </Card>

                {/* Compliance Badges */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Security & Compliance Status
                    </CardTitle>
                    <CardDescription>Current security certifications and compliance status</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-semibold text-green-900">HIPAA</p>
                          <p className="text-xs text-green-700">Compliant</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-semibold text-green-900">SOC 2</p>
                          <p className="text-xs text-green-700">Type II</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-semibold text-green-900">ISO 27001</p>
                          <p className="text-xs text-green-700">Certified</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <Globe className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-semibold text-blue-900">GDPR</p>
                          <p className="text-xs text-blue-700">Ready</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default UserAuth;