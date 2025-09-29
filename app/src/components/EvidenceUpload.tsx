import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { useEvidence } from "@/hooks/useEvidence";
import { useAIService } from "@/hooks/useAIService";
import { useOCR } from "@/hooks/useOCR";
import { HIPAASectionMapping } from "./HIPAASectionMapping";
import { supabase } from "@/integrations/supabase/client";
import { Upload, X, FileText, Sparkles, Loader2, Eye, EyeOff } from "lucide-react";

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
  onUploadComplete?: () => void; // New callback for when upload is complete
}

export const EvidenceUpload = ({ onSuccess, onUploadComplete }: EvidenceUploadProps) => {
  const { toast } = useToast();
  const { createEvidence } = useEvidence();
  const { classifyDocument, loading: aiLoading } = useAIService();
  const { processFile, isProcessing: ocrProcessing, progress: ocrProgress, lastResult: ocrResult, isFileSupported } = useOCR();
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
  const [aiSuggestions, setAISuggestions] = useState<{
    category: string;
    tags: string[];
    summary: string;
    hipaaSections: Array<{
      section: string;
      confidence: number;
      relevance: string;
      requirements: string[];
    }>;
  } | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [showExtractedText, setShowExtractedText] = useState(false);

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

  // Enhanced HIPAA sections with full coverage
  const hipaasSections = [
    // Administrative Safeguards
    "§164.308(a)(1) - Assigned Security Responsibility",
    "§164.308(a)(2) - Workforce Security",
    "§164.308(a)(3) - Information Access Management",
    "§164.308(a)(4) - Security Awareness and Training",
    "§164.308(a)(5) - Security Incident Procedures",
    "§164.308(a)(6) - Contingency Plan",
    "§164.308(a)(7) - Evaluation",
    "§164.308(a)(8) - Business Associate Contracts",
    
    // Physical Safeguards
    "§164.310(a)(1) - Facility Access Controls",
    "§164.310(a)(2) - Workstation Use",
    "§164.310(a)(2)(i) - Workstation Security",
    "§164.310(b) - Device and Media Controls",
    "§164.310(c) - Disposal",
    "§164.310(d) - Media Reuse",
    
    // Technical Safeguards
    "§164.312(a)(1) - Access Control",
    "§164.312(a)(2)(i) - Unique User Identification",
    "§164.312(a)(2)(ii) - Emergency Access Procedure",
    "§164.312(a)(2)(iii) - Automatic Logoff",
    "§164.312(a)(2)(iv) - Encryption and Decryption",
    "§164.312(b) - Audit Controls",
    "§164.312(c)(1) - Integrity",
    "§164.312(c)(2) - Person or Entity Authentication",
    "§164.312(d) - Transmission Security",
    "§164.312(e)(1) - Transmission Security",
    "§164.312(e)(2)(i) - Integrity Controls",
    "§164.312(e)(2)(ii) - Encryption"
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

  const handleFile = async (selectedFile: File) => {
    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (selectedFile.size > maxSize) {
      toast({
        title: "File Too Large",
        description: "File size must be less than 10MB",
        variant: "destructive"
      });
      return;
    }

    // Validate file type using OCR service
    if (!isFileSupported(selectedFile)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload PDF, DOC, DOCX, TXT, or image files (JPEG, PNG, GIF, BMP, TIFF)",
        variant: "destructive"
      });
      return;
    }

    setFile(selectedFile);
    // Auto-populate metadata based on filename
    const fileName = selectedFile.name.replace(/\.[^/.]+$/, "");
    setMetadata(prev => ({
      ...prev,
      title: fileName.replace(/_/g, " ")
    }));

    // Reset AI suggestions and extracted text
    setAISuggestions(null);
    setExtractedText("");
    setShowExtractedText(false);

    // Process file with OCR if supported
    if (isFileSupported(selectedFile)) {
      try {
        const result = await processFile(selectedFile);
        if (result.success && result.text) {
          setExtractedText(result.text);
          // Auto-trigger AI analysis with extracted text
          await handleAIAnalysisWithText(result.text);
        }
      } catch (error) {
        console.error('OCR processing error:', error);
        // Continue with upload even if OCR fails
      }
    }
  };

  const handleAIAnalysisWithText = async (text: string) => {
    if (!file) return;

    try {
      const result = await classifyDocument(text, file.name);
      if (result) {
        setAISuggestions(result);
        // Auto-apply suggestions to form
        setMetadata(prev => ({
          ...prev,
          category: result.category,
          tags: result.tags,
          notes: result.summary
        }));
        toast({
          title: "AI Analysis Complete",
          description: "Document has been analyzed and suggestions applied",
        });
      }
    } catch (error) {
      toast({
        title: "Analysis Error",
        description: "Could not analyze document content",
        variant: "destructive",
      });
    }
  };

  const handleAIAnalysis = async () => {
    if (!file) return;

    try {
      // Use extracted text if available, otherwise try to read file as text
      const text = extractedText || await file.text();
      await handleAIAnalysisWithText(text);
    } catch (error) {
      toast({
        title: "Analysis Error",
        description: "Could not analyze document content",
        variant: "destructive",
      });
    }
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

    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `evidence/${fileName}`;

      // Upload file to Supabase Storage
      setProgress(20);
      const { error: uploadError } = await supabase.storage
        .from('evidence')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        // Handle specific error cases
        if (uploadError.message.includes('Bucket not found')) {
          throw new Error('Evidence storage bucket not found. Please contact your administrator.');
        } else if (uploadError.message.includes('File too large')) {
          throw new Error('File is too large. Maximum size is 10MB.');
        } else if (uploadError.message.includes('Invalid file type')) {
          throw new Error('File type not allowed. Please upload PDF, DOC, DOCX, XLS, XLSX, TXT, CSV, or image files.');
        } else {
          throw new Error(`File upload failed: ${uploadError.message}`);
        }
      }

      setProgress(60);

      // Get public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from('evidence')
        .getPublicUrl(filePath);

      setProgress(80);

      // Create evidence record in database
      const evidenceData = {
        title: metadata.title || file.name,
        description: metadata.notes || `Uploaded ${file.name}`,
        file_url: publicUrl,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
        category: metadata.category,
        tags: metadata.tags,
        // uploaded_by will be set by the backend from the authenticated user
      };

      console.log('Creating evidence with data:', evidenceData);
      const newEvidence = await createEvidence(evidenceData);
      console.log('Created evidence:', newEvidence);
      
      setProgress(100);

      toast({
        title: "Upload Successful",
        description: `${file.name} has been uploaded and processed`
      });

      // Call onSuccess with the actual evidence data
      onSuccess(newEvidence);

      // Call onUploadComplete to notify parent component
      onUploadComplete?.();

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
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed", 
        description: error instanceof Error ? error.message : "Please try again",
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
          <div className="space-y-3">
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

            {/* OCR Processing Indicator */}
            {ocrProcessing && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting text from document...
                </div>
                <Progress value={ocrProgress} className="h-2" />
              </div>
            )}

            {/* OCR Results */}
            {ocrResult && ocrResult.success && extractedText && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <FileText className="h-4 w-4" />
                    Text extracted successfully
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowExtractedText(!showExtractedText)}
                    className="gap-1"
                  >
                    {showExtractedText ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {showExtractedText ? "Hide" : "View"} Text
                  </Button>
                </div>
                {showExtractedText && (
                  <div className="max-h-32 overflow-y-auto p-3 bg-muted/50 rounded-lg text-xs">
                    <p className="whitespace-pre-wrap">{extractedText}</p>
                  </div>
                )}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAIAnalysis}
              disabled={aiLoading || ocrProcessing}
              className="w-full flex items-center gap-2"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {aiLoading ? "Analyzing..." : "AI Auto-Fill"}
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
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff"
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
              {aiSuggestions && (
                <p className="text-xs text-muted-foreground">
                  AI suggested: {aiSuggestions.category}
                </p>
              )}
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

          {/* AI HIPAA Section Mapping */}
          {aiSuggestions && aiSuggestions.hipaaSections && aiSuggestions.hipaaSections.length > 0 && (
            <div className="space-y-2">
              <HIPAASectionMapping 
                sections={aiSuggestions.hipaaSections}
                onSectionSelect={(section) => setMetadata(prev => ({ ...prev, hipaaSection: section }))}
                onRefresh={handleAIAnalysis}
                loading={aiLoading}
              />
            </div>
          )}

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
            <Button type="submit" disabled={uploading || !metadata.category || aiLoading}>
              {uploading ? "Uploading..." : "Upload Evidence"}
            </Button>
          </div>
        </>
      )}
    </form>
  );
};