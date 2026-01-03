import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Send, 
  Scale, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  Copy, 
  ExternalLink,
  AlertTriangle,
  User,
  BookOpen,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Source {
  title: string;
  section: string;
  snippet: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  confidence?: number;
  timestamp: Date;
}

const suggestedQuestions = [
  "What are my rights as a tenant in India?",
  "How do I file a consumer complaint?",
  "What is the process for filing an RTI?",
  "Can I get bail in a non-bailable offense?",
];

const initialMessages: Message[] = [
  {
    id: "1",
    role: "assistant",
    content: "Namaste! I'm NyayaSahay, your AI legal assistant for Indian law. I can help you understand legal concepts, draft documents, and find relevant statutes and judgments.\n\nHow can I assist you today?",
    timestamp: new Date(),
  },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/legal-chat`;

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    const userInput = input;
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    let assistantContent = "";

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          question: userInput,
          messages: [{ role: "user", content: userInput }],
        }),
      });

      if (!resp.ok) {
        if (resp.status === 429) {
          toast({ title: "Rate Limited", description: "Please try again in a moment.", variant: "destructive" });
          setIsLoading(false);
          return;
        }
        if (resp.status === 402) {
          toast({ title: "Usage Limit", description: "AI usage limit reached.", variant: "destructive" });
          setIsLoading(false);
          return;
        }
        throw new Error("Failed to get response");
      }

      // Parse sources from headers
      const sourcesHeader = resp.headers.get("X-Legal-Sources");
      const confidenceHeader = resp.headers.get("X-Confidence");
      const sources: Source[] = sourcesHeader ? JSON.parse(sourcesHeader) : [];
      const confidence = confidenceHeader ? parseFloat(confidenceHeader) : 0.85;

      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      // Create initial assistant message
      const assistantId = (Date.now() + 1).toString();
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "", sources, confidence, timestamp: new Date() },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantContent += content;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: assistantContent } : m
                )
              );
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      toast({ title: "Error", description: "Failed to get response. Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Layout showFooter={false}>
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-4 animate-fade-in",
                  message.role === "user" && "flex-row-reverse"
                )}
              >
                {/* Avatar */}
                <div
                  className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
                    message.role === "user"
                      ? "bg-gold text-secondary-foreground"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {message.role === "user" ? (
                    <User className="h-5 w-5" />
                  ) : (
                    <Scale className="h-5 w-5" />
                  )}
                </div>

                {/* Message Content */}
                <div
                  className={cn(
                    "flex-1 max-w-2xl",
                    message.role === "user" && "text-right"
                  )}
                >
                  <Card
                    className={cn(
                      "p-4 inline-block text-left",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card"
                    )}
                  >
                    <div className="prose prose-sm max-w-none">
                      {message.content.split("\n").map((line, i) => (
                        <p key={i} className={cn(
                          "mb-2 last:mb-0",
                          message.role === "user" ? "text-primary-foreground" : "text-foreground"
                        )}>
                          {line}
                        </p>
                      ))}
                    </div>

                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          Sources
                        </p>
                        <div className="space-y-2">
                          {message.sources.map((source, i) => (
                            <div
                              key={i}
                              className="bg-muted/50 rounded-lg p-3 text-xs"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-semibold">{source.title}</span>
                                <Badge variant="outline" className="text-[10px]">
                                  {source.section}
                                </Badge>
                              </div>
                              <p className="text-muted-foreground line-clamp-2">
                                {source.snippet}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Confidence & Actions */}
                    {message.role === "assistant" && message.confidence && (
                      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant={message.confidence > 0.8 ? "success" : "warning"}>
                            {Math.round(message.confidence * 100)}% Confidence
                          </Badge>
                          {message.confidence < 0.7 && (
                            <span className="text-xs text-amber-600 flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Consider expert review
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ThumbsUp className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ThumbsDown className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>

                  <p className="text-xs text-muted-foreground mt-2">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex gap-4 animate-fade-in">
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                  <Scale className="h-5 w-5 text-primary-foreground" />
                </div>
                <Card className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gold rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                      <span className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                    </div>
                    <span className="text-sm text-muted-foreground">Analyzing legal sources...</span>
                  </div>
                </Card>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length === 1 && (
            <div className="px-4 md:px-6 pb-4">
              <p className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" />
                Try asking:
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((question) => (
                  <Button
                    key={question}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => setInput(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-border bg-background p-4 md:p-6">
            <div className="max-w-3xl mx-auto">
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask a legal question..."
                  className="w-full min-h-[56px] max-h-32 resize-none rounded-xl border border-border bg-card px-4 py-3 pr-14 text-base focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold transition-all"
                  rows={1}
                />
                <Button
                  variant="hero"
                  size="icon"
                  className="absolute right-2 bottom-2 h-10 w-10"
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                >
                  <Send className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                NyayaSahay provides legal information only—not legal advice. Always consult a qualified advocate.
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar - Quick Actions */}
        <div className="hidden lg:block w-72 border-l border-border bg-cream-dark p-4">
          <h3 className="font-display font-semibold mb-4">Quick Actions</h3>
          
          <div className="space-y-3">
            <Card variant="interactive" className="p-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gold/20 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-gold" />
                </div>
                <div>
                  <p className="font-medium text-sm">Generate Draft</p>
                  <p className="text-xs text-muted-foreground">Legal notice, RTI, etc.</p>
                </div>
              </div>
            </Card>

            <Card variant="interactive" className="p-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Browse Laws</p>
                  <p className="text-xs text-muted-foreground">IPC, CrPC, Constitution</p>
                </div>
              </div>
            </Card>

            <Card variant="interactive" className="p-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <ExternalLink className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">Find Lawyer</p>
                  <p className="text-xs text-muted-foreground">Get professional help</p>
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-6 p-4 bg-primary/5 rounded-xl border border-primary/10">
            <AlertTriangle className="h-5 w-5 text-gold mb-2" />
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Remember:</span> This AI provides 
              legal information only. For case-specific advice, consult a qualified advocate.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
