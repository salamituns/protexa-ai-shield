import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { Upload, X, FileText, Sparkles } from "lucide-react";

interface EvidenceUploadProps {
  onSuccess: (evidence: {
    id: string;
    title: string;
    description?: string;
    file_url?: string;
    file_name?: string;
    file_size?: number;
    file_type?: string;
    tags?: string[];
    category?: string;
    uploaded_by?: string;
    task_id?: string;
    created_at: string;
    updated_at: string;
  }) => void;
}

export const EvidenceUpload = ({ onSuccess }: EvidenceUploadProps) => {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [metadata, setMetadata] = useState({
    title: "",
    category: "",
    tags: [] as string[],
    hipaaSection: "",
    notes: ""
  });
  const [dragActive, setDragActive] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const categories = [
    "Policy Document",
    "Training Records", 
    "Security Logs",
    "Business Associate Agreements",
    "Audit Reports",
    "Risk Assessments",
    "Other"
  ];

  const suggestedTags = [
    "Access Control", "HIPAA", "Security", "Training", "Audit", 
    "Policy", "Encryption", "Authentication", "Compliance", "Risk"
  ];

  const hipaasSections = [
    "§164.308(a)(1) - Assigned Security Responsibility",
    "§164.308(a)(5) - Assigned Security Responsibility", 
    "§164.310(a)(1) - Facility Access Controls",
    "§164.312(a)(1) - Access Control",
    "§164.312(a)(2)(i) - Unique User Identification",
    "§164.312(b) - Audit Controls",
    "§164.312(c)(1) - Integrity",
    "§164.312(e)(1) - Transmission Security"
  ];

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, []);

  const handleFile = (selectedFile: File) => {
    setFile(selectedFile);
    // Auto-populate metadata based on filename
    const fileName = selectedFile.name.replace(/\.[^/.]+$/, "");
    setMetadata(prev => ({
      ...prev,
      title: fileName.replace(/_/g, " ")
    }));

    // AI-suggested tags based on filename (simplified simulation)
    const suggestedFromFile = [];
    const lowerFileName = fileName.toLowerCase();
    if (lowerFileName.includes("policy")) suggestedFromFile.push("Policy");
    if (lowerFileName.includes("training")) suggestedFromFile.push("Training");
    if (lowerFileName.includes("audit")) suggestedFromFile.push("Audit");
    if (lowerFileName.includes("access")) suggestedFromFile.push("Access Control");
    if (lowerFileName.includes("hipaa")) suggestedFromFile.push("HIPAA");
    
    setMetadata(prev => ({ ...prev, tags: suggestedFromFile }));
  };

  const addTag = (tag: string) => {
    if (!metadata.tags.includes(tag)) {
      setMetadata(prev => ({ 
        ...prev, 
        tags: [...prev.tags, tag]
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setMetadata(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      addTag(tagInput.trim());
      setTagInput("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !metadata.category) {
      toast({
        title: "Missing Information",
        description: "Please select a file and category",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    try {
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setProgress(100);
      
      onSuccess({
        id: Date.now().toString(),
        title: file.name,
        description: `Uploaded ${file.name}`,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
        category: metadata.category,
        uploaded_by: "Current User", // In real app, get from auth
        tags: metadata.tags,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      toast({
        title: "Upload Successful",
        description: `${file.name} has been uploaded and processed`
      });

      // Reset form
      setFile(null);
      setMetadata({
        title: "",
        category: "",
        tags: [],
        hipaaSection: "",
        notes: ""
      });
      
    } catch (error) {
      toast({
        title: "Upload Failed", 
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* File Drop Zone */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {file ? (
          <div className="flex items-center justify-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setFile(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div>
            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium">Drop files here to upload</p>
            <p className="text-muted-foreground mb-4">or</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById("file-input")?.click()}
            >
              Browse Files
            </Button>
            <input
              id="file-input"
              type="file"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              accept=".pdf,.doc,.docx,.xlsx,.xls,.txt,.log,.csv"
            />
          </div>
        )}
      </div>

      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Uploading...</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
      )}

      {file && (
        <>
          {/* Metadata Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Document Title</Label>
              <Input
                id="title"
                value={metadata.title}
                onChange={(e) => setMetadata(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter document title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={metadata.category} onValueChange={(value) => 
                setMetadata(prev => ({ ...prev, category: value }))
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hipaa-section">HIPAA Section</Label>
            <Select value={metadata.hipaaSection} onValueChange={(value) =>
              setMetadata(prev => ({ ...prev, hipaaSection: value }))
            }>
              <SelectTrigger>
                <SelectValue placeholder="Select HIPAA section" />
              </SelectTrigger>
              <SelectContent>
                {hipaasSections.map(section => (
                  <SelectItem key={section} value={section}>
                    {section}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tags Section */}
          <div className="space-y-3">
            <Label>Tags</Label>
            {metadata.tags.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {metadata.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary" className="gap-1">
                    {tag}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => removeTag(tag)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
            
            <div className="flex gap-2">
              <Input
                placeholder="Add custom tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyDown}
              />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-3 w-3" />
                AI Suggestions:
              </div>
              {suggestedTags.filter(tag => !metadata.tags.includes(tag)).slice(0, 5).map(tag => (
                <Button
                  key={tag}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addTag(tag)}
                  className="h-7 text-xs"
                >
                  + {tag}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={metadata.notes}
              onChange={(e) => setMetadata(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any additional context or notes about this document"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setFile(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading || !metadata.category}>
              {uploading ? "Uploading..." : "Upload Evidence"}
            </Button>
          </div>
        </>
      )}
    </form>
  );
};