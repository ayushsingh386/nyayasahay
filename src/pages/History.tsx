import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollReveal } from "@/hooks/useScrollReveal";
import { 
  History as HistoryIcon, 
  Search, 
  MessageSquare, 
  FileText, 
  Upload,
  Trash2,
  ChevronRight,
  Calendar,
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface HistoryItem {
  id: string;
  type: "chat" | "draft" | "upload";
  title: string;
  preview: string;
  date: Date;
  metadata?: Record<string, string>;
}

const mockHistory: HistoryItem[] = [
  {
    id: "1",
    type: "chat",
    title: "Tenant deposit refund query",
    preview: "What are my rights if landlord doesn't return security deposit after 3 months?",
    date: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: "2",
    type: "draft",
    title: "Legal Notice - Tenant Deposit",
    preview: "Generated a legal notice for security deposit recovery",
    date: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    metadata: { template: "Tenant Deposit Notice" },
  },
  {
    id: "3",
    type: "upload",
    title: "rental_agreement.pdf",
    preview: "Analyzed rental agreement, identified 5 key clauses",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    metadata: { fileSize: "1.2 MB" },
  },
  {
    id: "4",
    type: "chat",
    title: "Consumer complaint process",
    preview: "How do I file a consumer complaint against an e-commerce company?",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
  },
  {
    id: "5",
    type: "draft",
    title: "RTI Application",
    preview: "Generated RTI application for municipal corporation records",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
    metadata: { template: "RTI Application" },
  },
  {
    id: "6",
    type: "chat",
    title: "Employment termination rights",
    preview: "Can employer terminate without notice period? What compensation am I entitled to?",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
  },
];

const getIcon = (type: HistoryItem["type"]) => {
  switch (type) {
    case "chat":
      return MessageSquare;
    case "draft":
      return FileText;
    case "upload":
      return Upload;
  }
};

const getTypeBadge = (type: HistoryItem["type"]) => {
  switch (type) {
    case "chat":
      return { label: "Chat", variant: "navy" as const };
    case "draft":
      return { label: "Draft", variant: "gold" as const };
    case "upload":
      return { label: "Upload", variant: "success" as const };
  }
};

const formatDate = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export default function History() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | HistoryItem["type"]>("all");
  const [history, setHistory] = useState(mockHistory);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.preview.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || item.type === selectedType;
    return matchesSearch && matchesType;
  });

  const groupedHistory = filteredHistory.reduce((acc, item) => {
    const dateKey = item.date.toDateString();
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(item);
    return acc;
  }, {} as Record<string, HistoryItem[]>);

  const deleteItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <Layout>
      <div className="container py-12 md:py-20">
        {/* Header */}
        <ScrollReveal animation="fade-up">
          <div className="text-center mb-12">
            <Badge variant="gold" className="mb-4">
              <HistoryIcon className="h-3 w-3 mr-1" />
              Activity History
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Your History
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              View your past conversations, generated drafts, and uploaded documents.
            </p>
          </div>
        </ScrollReveal>

        {/* Search & Filters */}
        <ScrollReveal animation="fade-up" delay={100}>
          <div className="max-w-3xl mx-auto mb-8">
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              className="pl-12"
              placeholder="Search your history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {[
              { value: "all", label: "All", icon: HistoryIcon },
              { value: "chat", label: "Chats", icon: MessageSquare },
              { value: "draft", label: "Drafts", icon: FileText },
              { value: "upload", label: "Uploads", icon: Upload },
            ].map((type) => (
              <Button
                key={type.value}
                variant={selectedType === type.value ? "hero" : "outline"}
                size="sm"
                onClick={() => setSelectedType(type.value as typeof selectedType)}
              >
                <type.icon className="h-4 w-4" />
                {type.label}
              </Button>
            ))}
          </div>
          </div>
        </ScrollReveal>

        {/* History List */}
        <ScrollReveal animation="fade-up" delay={200}>
          <div className="max-w-3xl mx-auto">
            {filteredHistory.length === 0 ? (
            <Card variant="default" className="text-center p-12">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <HistoryIcon className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                No History Found
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                {searchQuery
                  ? "No items match your search query."
                  : "Start using NyayaSahay to see your activity here."}
              </p>
              <Link to="/chat">
                <Button variant="hero">
                  <MessageSquare className="h-4 w-4" />
                  Start a Conversation
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-8">
              {Object.entries(groupedHistory).map(([dateKey, items]) => (
                <div key={dateKey}>
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-sm font-medium text-muted-foreground">
                      {new Date(dateKey).toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {items.map((item) => {
                      const Icon = getIcon(item.type);
                      const badge = getTypeBadge(item.type);
                      return (
                        <Card
                          key={item.id}
                          variant="interactive"
                          className="group"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              <div
                                className={cn(
                                  "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                                  item.type === "chat" && "bg-primary/10",
                                  item.type === "draft" && "bg-gold/10",
                                  item.type === "upload" && "bg-emerald-500/10"
                                )}
                              >
                                <Icon
                                  className={cn(
                                    "h-5 w-5",
                                    item.type === "chat" && "text-primary",
                                    item.type === "draft" && "text-gold",
                                    item.type === "upload" && "text-emerald-600"
                                  )}
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold text-sm truncate">
                                    {item.title}
                                  </h4>
                                  <Badge variant={badge.variant} className="shrink-0">
                                    {badge.label}
                                  </Badge>
                                </div>

                                <p className="text-sm text-muted-foreground line-clamp-1">
                                  {item.preview}
                                </p>

                                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatDate(item.date)}
                                  </span>
                                  {item.metadata && Object.entries(item.metadata).map(([key, value]) => (
                                    <span key={key} className="flex items-center gap-1">
                                      • {value}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteItem(item.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                </Button>
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </ScrollReveal>
      </div>
    </Layout>
  );
}
