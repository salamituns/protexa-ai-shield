import { useState } from "react";
import { useEvidence } from "@/hooks/useEvidence";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, FolderPlus, Search, Filter, Grid, List, FileText, Calendar, User, Tag } from "lucide-react";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { EvidenceUpload } from "@/components/EvidenceUpload";
import { EvidenceDetail } from "@/components/EvidenceDetail";

interface Evidence {
  id: string;
  fileName: string;
  category: string;
  uploadedBy: string;
  uploadDate: string;
  tags: string[];
  hipaaSection: string;
  version: number;
  fileSize: string;
  status: "active" | "archived" | "pending";
}

const mockEvidence: Evidence[] = [
  {
    id: "1",
    fileName: "Access_Control_Policy.pdf",
    category: "Policy Document",
    uploadedBy: "Admin",
    uploadDate: "2025-01-13",
    tags: ["Access Control", "HIPAA", "Security"],
    hipaaSection: "§164.312(a)(2)(i)",
    version: 3,
    fileSize: "2.4 MB",
    status: "active"
  },
  {
    id: "2",
    fileName: "HIPAA_Training_Log.xlsx",
    category: "Training Records",
    uploadedBy: "HR Manager",
    uploadDate: "2025-01-12",
    tags: ["Training", "Staff Records", "Compliance"],
    hipaaSection: "§164.308(a)(5)",
    version: 1,
    fileSize: "1.2 MB",
    status: "active"
  },
  {
    id: "3",
    fileName: "Firewall_Audit.log",
    category: "Security Logs",
    uploadedBy: "IT Lead",
    uploadDate: "2025-01-10",
    tags: ["Security", "Audit", "Network"],
    hipaaSection: "§164.312(a)(1)",
    version: 1,
    fileSize: "856 KB",
    status: "active"
  }
];

export default function EvidenceManagement() {
  const { evidence, loading, fetchEvidence, createEvidence, updateEvidence, deleteEvidence } = useEvidence();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEvidence, setSelectedEvidence] = useState<typeof evidence[0] | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const categories = ["Policy Document", "Training Records", "Security Logs", "BAAs", "Reports", "Other"];

  const filteredEvidence = evidence?.filter(item => {
    const matchesSearch = (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  }) || [];

  const handleUploadSuccess = (newEvidence: typeof evidence[0]) => {
    setIsUploadOpen(false);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <main className="flex-1 p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-semibold text-foreground">Evidence Management</h1>
              <p className="text-muted-foreground mt-2">Centralized repository for HIPAA compliance documentation</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setShowUploadModal(true)} className="gap-2">
                <Upload className="h-4 w-4" />
                Upload Evidence
              </Button>
              <Button variant="outline" className="gap-2">
                <FolderPlus className="h-4 w-4" />
                Add Folder
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by filename, tags, or HIPAA section..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-[200px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "table" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setViewMode("table")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "grid" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Evidence Repository */}
          {viewMode === "table" ? (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Uploaded By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>HIPAA Section</TableHead>
                    <TableHead>Tags</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEvidence.map((item) => (
                    <TableRow 
                      key={item.id} 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelectedEvidence(item)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          {item.fileName}
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3" />
                          {item.uploadedBy}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3" />
                          {new Date(item.uploadDate).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {item.hipaaSection}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {item.tags.slice(0, 2).map((tag, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {item.tags.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{item.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredEvidence.map((item) => (
                <Card 
                  key={item.id} 
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedEvidence(item)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <CardTitle className="text-sm truncate">{item.fileName}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Category</p>
                        <p className="text-sm font-medium">{item.category}</p>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{item.uploadedBy}</span>
                        <span>{new Date(item.uploadDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {item.tags.slice(0, 2).map((tag, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {item.tags.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{item.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                      <Badge variant="outline" className="text-xs w-fit">
                        {item.hipaaSection}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Upload Modal */}
          <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Upload Evidence</DialogTitle>
              </DialogHeader>
              <EvidenceUpload onSuccess={handleUploadSuccess} />
            </DialogContent>
          </Dialog>

          {/* Evidence Detail Modal */}
          {selectedEvidence && (
            <EvidenceDetail
              evidence={selectedEvidence}
              onClose={() => setSelectedEvidence(null)}
              onUpdate={(updated) => {
                setEvidence(prev => prev.map(item => 
                  item.id === updated.id ? updated : item
                ));
                setSelectedEvidence(updated);
              }}
            />
          )}
        </main>
      </div>
    </SidebarProvider>
  );
};

