import { useState, useMemo } from "react";
import { useEvidence } from "@/hooks/useEvidence";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EvidenceUpload } from "@/components/EvidenceUpload";
import { UserMenu } from "@/components/UserMenu";
import { EvidenceDetail } from "@/components/EvidenceDetail";
import { 
  Search, 
  Filter,
  Upload,
  FolderPlus,
  Grid3X3,
  List,
  FileText,
  Bell,
  RefreshCw
} from "lucide-react";
import { format } from "date-fns";

export default function EvidenceManagement() {
  const { user, isAdmin } = useAuth();
  const { evidence, loading, fetchEvidence, createEvidence, updateEvidence, deleteEvidence } = useEvidence();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEvidence, setSelectedEvidence] = useState<typeof evidence[0] | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const categories = ["Policy Document", "Training Records", "Security Logs", "BAAs", "Reports", "Other"];

  // Filter evidence based on user role
  const userEvidence = useMemo(() => {
    console.log('EvidenceManagement: Raw evidence data:', evidence);
    console.log('EvidenceManagement: User ID:', user?.id);
    console.log('EvidenceManagement: Is Admin:', isAdmin());
    
    if (isAdmin()) {
      console.log('EvidenceManagement: Admin - showing all evidence');
      return evidence; // Admins see all evidence
    } else {
      const filtered = evidence?.filter(item => item.uploaded_by === user?.id) || []; // Regular users see only their own
      console.log('EvidenceManagement: User - filtered evidence:', filtered);
      return filtered;
    }
  }, [evidence, user?.id, isAdmin]);

  const filteredEvidence = userEvidence?.filter(item => {
    const matchesSearch = (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  }) || [];

  const handleUploadSuccess = (newEvidence: typeof evidence[0]) => {
    console.log('EvidenceManagement: Upload success, new evidence:', newEvidence);
    setIsUploadOpen(false);
  };

  const handleUploadComplete = () => {
    console.log('EvidenceManagement: Upload complete, refreshing evidence list');
    // Force refresh the evidence list to ensure it's up to date
    fetchEvidence();
  };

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
                <h1 className="text-2xl font-light tracking-tight">Evidence Management</h1>
                <p className="text-sm text-muted-foreground font-light">
                  {isAdmin() ? 'Centralized repository for all HIPAA compliance documentation' : 'Your personal evidence repository for HIPAA compliance documentation'}
                </p>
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
          <main className="flex-1 p-8 space-y-8 overflow-auto bg-background">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-4">
                <Button onClick={() => setIsUploadOpen(true)} className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload Evidence
                </Button>
                <Button variant="outline" className="gap-2">
                  <FolderPlus className="h-4 w-4" />
                  New Category
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => fetchEvidence()} 
                  disabled={loading}
                  className="gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'table' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search evidence..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Evidence Repository */}
            <Card>
              <CardHeader>
                <CardTitle>Evidence Repository</CardTitle>
                <CardDescription>
                  {loading ? 'Loading...' : `${filteredEvidence.length} evidence items found`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-[250px]" />
                          <Skeleton className="h-4 w-[200px]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : viewMode === 'table' ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Uploaded By</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead>Upload Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Size</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEvidence.map((item) => (
                        <TableRow key={item.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedEvidence(item)}>
                          <TableCell className="font-medium">{item.file_name || item.title}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{item.category}</Badge>
                          </TableCell>
                          <TableCell>{item.uploaded_by || 'System'}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {item.tags?.map(tag => (
                                <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>{item.created_at ? format(new Date(item.created_at), "MMM dd, yyyy") : 'N/A'}</TableCell>
                          <TableCell>
                            <Badge variant="outline">Active</Badge>
                          </TableCell>
                          <TableCell>{item.file_size ? `${Math.round(item.file_size / 1024)} KB` : 'N/A'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredEvidence.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setSelectedEvidence(item)}
                        className="p-6 rounded-xl bg-card border border-border hover:shadow-md transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <FileText className="h-8 w-8 text-primary" />
                            <div>
                              <h3 className="font-medium text-sm">{item.file_name || item.title}</h3>
                              <p className="text-xs text-muted-foreground mt-1">{item.category}</p>
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                        </div>
                        
                        <div className="space-y-2 text-xs text-muted-foreground">
                          <div className="flex justify-between">
                            <span>Uploaded by:</span>
                            <span>{item.uploaded_by || 'System'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Date:</span>
                            <span>{item.created_at ? format(new Date(item.created_at), "MMM dd, yyyy") : 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Size:</span>
                            <span>{item.file_size ? `${Math.round(item.file_size / 1024)} KB` : 'N/A'}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-1 mt-4">
                          {item.tags?.slice(0, 3).map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </main>
        </div>

        {/* Upload Modal */}
        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload Evidence</DialogTitle>
              <DialogDescription>Upload compliance documentation for HIPAA audit trail</DialogDescription>
            </DialogHeader>
            <EvidenceUpload 
              onSuccess={handleUploadSuccess} 
              onUploadComplete={handleUploadComplete}
            />
          </DialogContent>
        </Dialog>

        {/* Evidence Detail Modal */}
        <Dialog open={!!selectedEvidence} onOpenChange={() => setSelectedEvidence(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
            {selectedEvidence && (
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">{selectedEvidence.title}</h2>
                <div className="space-y-4">
                  <div>
                    <strong>Category:</strong> {selectedEvidence.category}
                  </div>
                  <div>
                    <strong>File Name:</strong> {selectedEvidence.file_name || selectedEvidence.title}
                  </div>
                  <div>
                    <strong>Uploaded By:</strong> {selectedEvidence.uploaded_by || 'System'}
                  </div>
                  <div>
                    <strong>Upload Date:</strong> {selectedEvidence.created_at ? format(new Date(selectedEvidence.created_at), "PPP") : 'N/A'}
                  </div>
                  {selectedEvidence.tags && (
                    <div>
                      <strong>Tags:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedEvidence.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}