import { useState, useCallback } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Upload as UploadIcon, 
  FileText, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Download,
  Eye,
  FileType,
  Scale
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: "uploading" | "analyzing" | "complete" | "error";
  progress: number;
  summary?: string;
  keyClauses?: string[];
}

export default function Upload() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const simulateUpload = (file: File) => {
    const uploadedFile: UploadedFile = {
      id: Date.now().toString(),
      name: file.name,
      size: file.size,
      type: file.type,
      status: "uploading",
      progress: 0,
    };

    setFiles((prev) => [...prev, uploadedFile]);

    // Simulate upload progress
    const uploadInterval = setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id === uploadedFile.id && f.status === "uploading") {
            const newProgress = f.progress + 20;
            if (newProgress >= 100) {
              clearInterval(uploadInterval);
              return { ...f, progress: 100, status: "analyzing" };
            }
            return { ...f, progress: newProgress };
          }
          return f;
        })
      );
    }, 300);

    // Simulate analysis
    setTimeout(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id === uploadedFile.id) {
            return {
              ...f,
              status: "complete",
              summary: "This document appears to be a rental agreement between a landlord and tenant. It covers the terms of tenancy including rent amount, security deposit, maintenance responsibilities, and termination clauses.",
              keyClauses: [
                "Rent: ₹25,000 per month, payable on 1st of each month",
                "Security Deposit: ₹75,000 (3 months' rent)",
                "Lock-in Period: 11 months",
                "Notice Period: 2 months for termination",
                "Maintenance: Tenant responsible for minor repairs under ₹5,000",
              ],
            };
          }
          return f;
        })
      );
      toast({
        title: "Document Analyzed",
        description: `${file.name} has been successfully analyzed.`,
      });
    }, 3000);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    droppedFiles.forEach(simulateUpload);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach(simulateUpload);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Layout>
      <div className="container py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="gold" className="mb-4">
            <UploadIcon className="h-3 w-3 mr-1" />
            Document Analysis
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Upload Legal Documents
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Get AI-powered summaries, key clause extraction, and legal analysis 
            of your documents. Supports PDFs, DOCs, and text files.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Area */}
          <div>
            <Card variant="elevated">
              <CardContent className="p-8">
                <div
                  className={cn(
                    "border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 cursor-pointer",
                    isDragOver
                      ? "border-gold bg-gold/5"
                      : "border-border hover:border-gold/50 hover:bg-muted/50"
                  )}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById("file-input")?.click()}
                >
                  <input
                    id="file-input"
                    type="file"
                    className="hidden"
                    multiple
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileSelect}
                  />
                  
                  <div className="h-16 w-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
                    <UploadIcon className="h-8 w-8 text-gold" />
                  </div>
                  
                  <h3 className="font-display font-semibold text-lg mb-2">
                    Drop files here or click to upload
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Support for PDF, DOC, DOCX, TXT files up to 20MB
                  </p>
                  
                  <Button variant="hero">
                    <UploadIcon className="h-4 w-4" />
                    Select Files
                  </Button>
                </div>

                {/* File List */}
                {files.length > 0 && (
                  <div className="mt-6 space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground">
                      Uploaded Files
                    </h4>
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{file.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{formatFileSize(file.size)}</span>
                            {file.status === "uploading" && (
                              <span className="text-gold">{file.progress}% uploaded</span>
                            )}
                            {file.status === "analyzing" && (
                              <span className="text-gold flex items-center gap-1">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Analyzing...
                              </span>
                            )}
                            {file.status === "complete" && (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Complete
                              </span>
                            )}
                            {file.status === "error" && (
                              <span className="text-destructive flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                Error
                              </span>
                            )}
                          </div>
                          
                          {file.status === "uploading" && (
                            <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gold transition-all duration-300"
                                style={{ width: `${file.progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          onClick={() => removeFile(file.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Analysis Results */}
          <div>
            {files.some((f) => f.status === "complete") ? (
              <div className="space-y-4">
                {files
                  .filter((f) => f.status === "complete")
                  .map((file) => (
                    <Card key={file.id} variant="gold">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{file.name}</CardTitle>
                            <CardDescription>Analysis complete</CardDescription>
                          </div>
                          <Badge variant="success">Analyzed</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Summary */}
                        <div>
                          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <Scale className="h-4 w-4 text-gold" />
                            Document Summary
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {file.summary}
                          </p>
                        </div>

                        {/* Key Clauses */}
                        {file.keyClauses && (
                          <div>
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                              <FileType className="h-4 w-4 text-gold" />
                              Key Clauses Identified
                            </h4>
                            <ul className="space-y-2">
                              {file.keyClauses.map((clause, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2 text-sm"
                                >
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{clause}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-4 border-t border-border">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                            View Full Analysis
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                            Download Report
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <Card variant="default" className="h-full flex items-center justify-center min-h-[400px]">
                <div className="text-center p-8">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">
                    No Documents Analyzed Yet
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Upload a legal document to get an AI-powered summary 
                    and key clause extraction.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
