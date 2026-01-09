import { useState, useCallback } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Upload as UploadIcon, 
  FileText, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Download,
  Scale,
  BookOpen,
  Users,
  Calendar,
  AlertTriangle,
  Gavel,
  FileType
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface LegalAnalysis {
  summary: string;
  documentType: string;
  keyProvisions: Array<{
    title: string;
    content: string;
    implications?: string;
  }>;
  citations: Array<{
    reference: string;
    context?: string;
    lawName: string;
  }>;
  parties?: Array<{
    name: string;
    role: string;
  }>;
  importantDates?: Array<{
    date: string;
    significance: string;
  }>;
  obligations?: Array<{
    party: string;
    obligation: string;
  }>;
  risks?: string[];
  applicableLaws: string[];
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: "uploading" | "extracting" | "analyzing" | "complete" | "error";
  progress: number;
  analysis?: LegalAnalysis;
  error?: string;
}

// PDF.js text extraction
async function extractTextFromPDF(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const typedArray = new Uint8Array(e.target?.result as ArrayBuffer);
        
        // Basic PDF text extraction - look for text streams
        const decoder = new TextDecoder('utf-8');
        let text = decoder.decode(typedArray);
        
        // Extract readable text from PDF structure
        const textMatches: string[] = [];
        
        // Pattern to find text between parentheses in PDF streams
        const parenPattern = /\(([^)]+)\)/g;
        let match;
        while ((match = parenPattern.exec(text)) !== null) {
          const extracted = match[1]
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '')
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\');
          if (extracted.length > 2 && /[a-zA-Z]/.test(extracted)) {
            textMatches.push(extracted);
          }
        }
        
        // Also try to extract text from text objects
        const tjPattern = /\[((?:[^[\]]*|\[[^\]]*\])*)\]\s*TJ/g;
        while ((match = tjPattern.exec(text)) !== null) {
          const content = match[1];
          const stringPattern = /\(([^)]*)\)/g;
          let stringMatch;
          while ((stringMatch = stringPattern.exec(content)) !== null) {
            if (stringMatch[1].length > 0) {
              textMatches.push(stringMatch[1]);
            }
          }
        }
        
        const extractedText = textMatches.join(' ').replace(/\s+/g, ' ').trim();
        
        if (extractedText.length < 100) {
          // If extraction failed, use file info as placeholder
          resolve(`[PDF Document: ${file.name}]\n\nThis PDF requires OCR processing for full text extraction. Please ensure the document contains selectable text.`);
        } else {
          resolve(extractedText);
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

async function extractTextFromFile(file: File): Promise<string> {
  if (file.type === 'application/pdf') {
    return extractTextFromPDF(file);
  } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
    return file.text();
  } else if (file.type.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
    // For Word documents, read as text (basic extraction)
    const text = await file.text();
    // Try to extract readable content
    const cleanText = text.replace(/[^\x20-\x7E\n\r]/g, ' ').replace(/\s+/g, ' ');
    return cleanText.length > 100 ? cleanText : `[Word Document: ${file.name}]\n\nPlease convert to PDF or TXT for full analysis.`;
  }
  return file.text();
}

export default function Upload() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const analyzeDocument = async (file: File) => {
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
    const updateProgress = (progress: number) => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id ? { ...f, progress } : f
        )
      );
    };

    try {
      // Upload progress simulation
      for (let i = 0; i <= 100; i += 20) {
        updateProgress(i);
        await new Promise((r) => setTimeout(r, 100));
      }

      // Extract text
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id ? { ...f, status: "extracting" } : f
        )
      );

      const documentText = await extractTextFromFile(file);

      // Analyze with AI
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id ? { ...f, status: "analyzing" } : f
        )
      );

      const { data, error } = await supabase.functions.invoke("analyze-document", {
        body: { documentText, fileName: file.name },
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id
            ? { ...f, status: "complete", analysis: data.analysis }
            : f
        )
      );

      toast({
        title: "Document Analyzed",
        description: `${file.name} has been successfully analyzed.`,
      });
    } catch (error) {
      console.error("Analysis error:", error);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id
            ? { ...f, status: "error", error: error instanceof Error ? error.message : "Analysis failed" }
            : f
        )
      );

      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze document",
        variant: "destructive",
      });
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    droppedFiles.forEach(analyzeDocument);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach(analyzeDocument);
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

  const completedFiles = files.filter((f) => f.status === "complete");
  const selectedFile = completedFiles[0];

  return (
    <Layout>
      <div className="container py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="gold" className="mb-4">
            <Scale className="h-3 w-3 mr-1" />
            Legal Document Analyzer
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
            AI-Powered Legal Document Analysis
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Upload legal documents to extract key provisions, citations, parties, 
            obligations, and get comprehensive legal analysis based on Indian law.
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
                    Drop legal documents here
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Supports PDF, DOC, DOCX, TXT files up to 20MB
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
                      Documents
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
                            {file.status === "extracting" && (
                              <span className="text-gold flex items-center gap-1">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Extracting text...
                              </span>
                            )}
                            {file.status === "analyzing" && (
                              <span className="text-gold flex items-center gap-1">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Analyzing with AI...
                              </span>
                            )}
                            {file.status === "complete" && (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Analysis Complete
                              </span>
                            )}
                            {file.status === "error" && (
                              <span className="text-destructive flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                {file.error || "Error"}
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
            {selectedFile?.analysis ? (
              <Card variant="gold">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{selectedFile.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">{selectedFile.analysis.documentType}</Badge>
                      </CardDescription>
                    </div>
                    <Badge variant="success">Analyzed</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid grid-cols-4 mb-4">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="citations">Citations</TabsTrigger>
                      <TabsTrigger value="parties">Parties</TabsTrigger>
                      <TabsTrigger value="risks">Risks</TabsTrigger>
                    </TabsList>

                    <ScrollArea className="h-[400px] pr-4">
                      <TabsContent value="overview" className="space-y-6 mt-0">
                        {/* Summary */}
                        <div>
                          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <Scale className="h-4 w-4 text-gold" />
                            Document Summary
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {selectedFile.analysis.summary}
                          </p>
                        </div>

                        {/* Key Provisions */}
                        <div>
                          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            <FileType className="h-4 w-4 text-gold" />
                            Key Provisions ({selectedFile.analysis.keyProvisions.length})
                          </h4>
                          <div className="space-y-3">
                            {selectedFile.analysis.keyProvisions.map((provision, i) => (
                              <div key={i} className="p-3 bg-muted/50 rounded-lg">
                                <h5 className="font-medium text-sm">{provision.title}</h5>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {provision.content}
                                </p>
                                {provision.implications && (
                                  <p className="text-xs text-gold mt-2">
                                    <strong>Implications:</strong> {provision.implications}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Applicable Laws */}
                        <div>
                          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            <Gavel className="h-4 w-4 text-gold" />
                            Applicable Laws
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedFile.analysis.applicableLaws.map((law, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {law}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="citations" className="space-y-4 mt-0">
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-gold" />
                          Legal Citations ({selectedFile.analysis.citations.length})
                        </h4>
                        {selectedFile.analysis.citations.length > 0 ? (
                          <div className="space-y-3">
                            {selectedFile.analysis.citations.map((citation, i) => (
                              <div key={i} className="p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <Badge variant="gold" className="text-xs mb-2">
                                      {citation.reference}
                                    </Badge>
                                    <p className="text-sm font-medium">{citation.lawName}</p>
                                    {citation.context && (
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {citation.context}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No citations found in this document.</p>
                        )}

                        {/* Important Dates */}
                        {selectedFile.analysis.importantDates && selectedFile.analysis.importantDates.length > 0 && (
                          <div className="mt-6">
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-gold" />
                              Important Dates
                            </h4>
                            <div className="space-y-2">
                              {selectedFile.analysis.importantDates.map((item, i) => (
                                <div key={i} className="flex items-start gap-3 p-2 bg-muted/30 rounded">
                                  <Badge variant="outline" className="text-xs shrink-0">
                                    {item.date}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">
                                    {item.significance}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="parties" className="space-y-4 mt-0">
                        {/* Parties */}
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                          <Users className="h-4 w-4 text-gold" />
                          Parties Involved
                        </h4>
                        {selectedFile.analysis.parties && selectedFile.analysis.parties.length > 0 ? (
                          <div className="space-y-2">
                            {selectedFile.analysis.parties.map((party, i) => (
                              <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <span className="font-medium text-sm">{party.name}</span>
                                <Badge variant="outline">{party.role}</Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No specific parties identified.</p>
                        )}

                        {/* Obligations */}
                        {selectedFile.analysis.obligations && selectedFile.analysis.obligations.length > 0 && (
                          <div className="mt-6">
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-gold" />
                              Key Obligations
                            </h4>
                            <div className="space-y-2">
                              {selectedFile.analysis.obligations.map((item, i) => (
                                <div key={i} className="p-3 bg-muted/50 rounded-lg">
                                  <p className="text-xs text-gold font-medium mb-1">{item.party}</p>
                                  <p className="text-sm text-muted-foreground">{item.obligation}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="risks" className="space-y-4 mt-0">
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-gold" />
                          Potential Legal Risks
                        </h4>
                        {selectedFile.analysis.risks && selectedFile.analysis.risks.length > 0 ? (
                          <div className="space-y-2">
                            {selectedFile.analysis.risks.map((risk, i) => (
                              <div key={i} className="flex items-start gap-3 p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                                <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                                <p className="text-sm">{risk}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No significant risks identified.</p>
                        )}
                      </TabsContent>
                    </ScrollArea>
                  </Tabs>

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 mt-4 border-t border-border">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Download className="h-4 w-4" />
                      Export Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card variant="default" className="h-full flex items-center justify-center min-h-[500px]">
                <div className="text-center p-8">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Scale className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">
                    No Documents Analyzed Yet
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Upload a legal document to extract provisions, citations, 
                    parties, and get AI-powered legal analysis.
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
