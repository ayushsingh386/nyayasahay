import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  FileText,
  Mic,
  MicOff,
  Briefcase,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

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

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/legal-chat`;

export default function Chat() {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to use the legal chat assistant.",
        variant: "destructive",
      });
      navigate("/auth");
    }
  }, [user, authLoading, navigate, toast]);

  // Voice search
  const handleVoiceResult = useCallback((transcript: string) => {
    setInput(transcript);
  }, []);

  const { isListening, isSupported, startListening, stopListening, transcript } = useVoiceSearch(handleVoiceResult);

  // Update input when transcript changes
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const suggestedQuestions = [
    "What are my rights as a tenant in India?",
    "How do I file a consumer complaint?",
    "What is the process for filing an RTI?",
    "Can I get bail in a non-bailable offense?",
  ];

  // Initialize with greeting
  useEffect(() => {
    const greeting = `${t('chat.greeting')}\n\n${t('chat.howCanIHelp')}`;
    setMessages([{
      id: "1",
      role: "assistant",
      content: greeting,
      timestamp: new Date(),
    }]);
  }, [t]);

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
      // Get the current session token for authentication
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast({ title: "Session Expired", description: "Please log in again.", variant: "destructive" });
        navigate("/auth");
        setIsLoading(false);
        return;
      }

      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          question: userInput,
          messages: [{ role: "user", content: userInput }],
        }),
      });

      if (!resp.ok) {
        if (resp.status === 401) {
          toast({ title: "Session Expired", description: "Please log in again.", variant: "destructive" });
          navigate("/auth");
          setIsLoading(false);
          return;
        }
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

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <Layout showFooter={false}>
      <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] overflow-hidden">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 scrollbar-thin">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-2 sm:gap-3 md:gap-4 animate-fade-in",
                  message.role === "user" && "flex-row-reverse"
                )}
              >
                {/* Avatar */}
                <div
                  className={cn(
                    "h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center shrink-0",
                    message.role === "user"
                      ? "bg-gold text-secondary-foreground"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {message.role === "user" ? (
                    <User className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : (
                    <Scale className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                </div>

                {/* Message Content */}
                <div
                  className={cn(
                    "flex-1 min-w-0 max-w-full sm:max-w-[85%] md:max-w-2xl",
                    message.role === "user" && "flex flex-col items-end"
                  )}
                >
                  <Card
                    className={cn(
                      "p-3 sm:p-4 inline-block text-left max-w-full",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card"
                    )}
                  >
                    <div className="prose prose-sm max-w-none break-words">
                      {message.content.split("\n").map((line, i) => (
                        <p key={i} className={cn(
                          "mb-2 last:mb-0 text-sm sm:text-base break-words",
                          message.role === "user" ? "text-primary-foreground" : "text-foreground"
                        )}>
                          {line}
                        </p>
                      ))}
                    </div>

                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          Sources
                        </p>
                        <div className="space-y-2">
                          {message.sources.map((source, i) => (
                            <div
                              key={i}
                              className="bg-muted/50 rounded-lg p-2 sm:p-3 text-xs"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                                <span className="font-semibold text-xs sm:text-sm truncate">{source.title}</span>
                                <Badge variant="outline" className="text-[10px] w-fit shrink-0">
                                  {source.section}
                                </Badge>
                              </div>
                              <p className="text-muted-foreground line-clamp-2 text-[11px] sm:text-xs">
                                {source.snippet}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Confidence & Actions */}
                    {message.role === "assistant" && message.confidence && (
                      <div className="mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={message.confidence > 0.8 ? "success" : "warning"} className="text-[10px] sm:text-xs">
                            {Math.round(message.confidence * 100)}% Confidence
                          </Badge>
                          {message.confidence < 0.7 && (
                            <span className="text-[10px] sm:text-xs text-amber-600 flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Expert review needed
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                            <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                            <ThumbsUp className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                            <ThumbsDown className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>

                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 sm:mt-2">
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
              <div className="flex gap-2 sm:gap-3 md:gap-4 animate-fade-in">
                <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <Scale className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
                </div>
                <Card className="p-3 sm:p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gold rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                    </div>
                    <span className="text-xs sm:text-sm text-muted-foreground">Analyzing legal sources...</span>
                  </div>
                </Card>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length === 1 && (
            <div className="px-3 sm:px-4 md:px-6 pb-3 sm:pb-4 overflow-x-auto">
              <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3 flex items-center gap-2">
                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-gold" />
                Try asking:
              </p>
              <div className="flex flex-nowrap sm:flex-wrap gap-2 pb-2 sm:pb-0 overflow-x-auto scrollbar-thin">
                {suggestedQuestions.map((question) => (
                  <Button
                    key={question}
                    variant="outline"
                    size="sm"
                    className="text-[10px] sm:text-xs whitespace-nowrap shrink-0"
                    onClick={() => setInput(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-border bg-background p-3 sm:p-4 md:p-6 shrink-0">
            <div className="max-w-3xl mx-auto">
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={t('chat.placeholder')}
                    className="w-full min-h-[48px] sm:min-h-[56px] max-h-28 sm:max-h-32 resize-none rounded-xl border border-border bg-card px-3 sm:px-4 py-2.5 sm:py-3 pr-12 sm:pr-14 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold transition-all"
                    rows={1}
                  />
                  <Button
                    variant="hero"
                    size="icon"
                    className="absolute right-1.5 sm:right-2 bottom-1.5 sm:bottom-2 h-8 w-8 sm:h-10 sm:w-10"
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                  >
                    <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </div>
                {isSupported && (
                  <Button
                    variant={isListening ? "destructive" : "outline"}
                    size="icon"
                    className={cn(
                      "h-[48px] w-[48px] sm:h-[56px] sm:w-[56px] shrink-0",
                      isListening && "animate-pulse"
                    )}
                    onClick={toggleVoice}
                  >
                    {isListening ? (
                      <MicOff className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </Button>
                )}
              </div>
              {isListening && (
                <p className="text-xs text-gold mt-2 text-center animate-pulse">
                  {t('chat.listening')}
                </p>
              )}
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-2 text-center hidden sm:block">
                NyayaSahay provides legal information only—not legal advice. Always consult a qualified advocate.
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar - Quick Actions (Desktop only) */}
        <div className="hidden lg:block w-64 xl:w-72 border-l border-border bg-cream-dark p-4 shrink-0 overflow-y-auto">
          <h3 className="font-display font-semibold mb-4 text-sm">{t('quickActions.title')}</h3>
          
          <div className="space-y-3">
            <Link to="/drafts">
              <Card variant="interactive" className="p-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gold/20 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-gold" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{t('quickActions.generateDraft')}</p>
                    <p className="text-xs text-muted-foreground truncate">Legal notice, RTI, etc.</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/explore">
              <Card variant="interactive" className="p-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{t('quickActions.browseLaws')}</p>
                    <p className="text-xs text-muted-foreground truncate">BNS, BNSS, Constitution</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/find-lawyer">
              <Card variant="interactive" className="p-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Users className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{t('quickActions.findLawyer')}</p>
                    <p className="text-xs text-muted-foreground truncate">Get professional help</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/cases">
              <Card variant="interactive" className="p-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <Briefcase className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{t('quickActions.trackCase')}</p>
                    <p className="text-xs text-muted-foreground truncate">Monitor your cases</p>
                  </div>
                </div>
              </Card>
            </Link>
          </div>

          <div className="mt-6 p-3 bg-primary/5 rounded-xl border border-primary/10">
            <AlertTriangle className="h-4 w-4 text-gold mb-2" />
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
