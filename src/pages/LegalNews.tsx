import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Newspaper, 
  Calendar, 
  ExternalLink, 
  Bell, 
  Gavel, 
  Scale, 
  Building2,
  FileText,
  TrendingUp,
  Clock,
  Bookmark,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'supreme_court' | 'high_court' | 'legislation' | 'policy' | 'general';
  date: string;
  source: string;
  url?: string;
  isBreaking?: boolean;
}

const categoryConfig: Record<NewsItem['category'], { label: string; icon: React.ElementType; color: string }> = {
  supreme_court: { label: 'Supreme Court', icon: Scale, color: 'bg-red-500/10 text-red-600 border-red-500/20' },
  high_court: { label: 'High Court', icon: Gavel, color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  legislation: { label: 'Legislation', icon: FileText, color: 'bg-green-500/10 text-green-600 border-green-500/20' },
  policy: { label: 'Policy', icon: Building2, color: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
  general: { label: 'General', icon: Newspaper, color: 'bg-gray-500/10 text-gray-600 border-gray-500/20' },
};

const NEWS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/legal-news`;

export default function LegalNews() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [savedArticles, setSavedArticles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchNews = async (showRefreshToast = false) => {
    try {
      if (showRefreshToast) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const response = await fetch(NEWS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch news");
      }

      const data = await response.json();
      
      if (data.news && data.news.length > 0) {
        setNews(data.news);
        setLastUpdated(new Date(data.updatedAt));
        if (showRefreshToast) {
          toast({
            title: "News Updated",
            description: `Loaded ${data.news.length} latest legal news articles`,
          });
        }
      } else if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error fetching news:", error);
      toast({
        title: "Error",
        description: "Failed to load live news. Showing cached content.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filteredNews = activeTab === 'all' 
    ? news 
    : activeTab === 'saved'
    ? news.filter(item => savedArticles.includes(item.id))
    : news.filter(item => item.category === activeTab);

  const toggleSave = (id: string) => {
    setSavedArticles(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleRefresh = () => {
    fetchNews(true);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">{t('news.title')}</h1>
            <p className="text-muted-foreground mt-1">{t('news.subtitle')}</p>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Last updated: {format(lastUpdated, 'MMM d, yyyy h:mm a')}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" className="gap-2">
              <Bell className="h-4 w-4" />
              Subscribe
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-gold mb-4" />
            <p className="text-muted-foreground">Loading latest legal news...</p>
          </div>
        )}

        {!isLoading && (
          <>
            {/* Breaking News Banner */}
            {news.some(item => item.isBreaking) && (
              <Card className="mb-6 border-red-500/50 bg-red-500/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-red-500 text-white animate-pulse">BREAKING</Badge>
                    <p className="font-medium text-sm md:text-base">
                      {news.find(item => item.isBreaking)?.title}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent p-0">
                <TabsTrigger value="all" className="data-[state=active]:bg-gold data-[state=active]:text-navy">
                  All News
                </TabsTrigger>
                <TabsTrigger value="supreme_court" className="data-[state=active]:bg-gold data-[state=active]:text-navy">
                  <Scale className="h-4 w-4 mr-1" />
                  Supreme Court
                </TabsTrigger>
                <TabsTrigger value="high_court" className="data-[state=active]:bg-gold data-[state=active]:text-navy">
                  <Gavel className="h-4 w-4 mr-1" />
                  High Courts
                </TabsTrigger>
                <TabsTrigger value="legislation" className="data-[state=active]:bg-gold data-[state=active]:text-navy">
                  <FileText className="h-4 w-4 mr-1" />
                  Legislation
                </TabsTrigger>
                <TabsTrigger value="policy" className="data-[state=active]:bg-gold data-[state=active]:text-navy">
                  <Building2 className="h-4 w-4 mr-1" />
                  Policy
                </TabsTrigger>
                <TabsTrigger value="saved" className="data-[state=active]:bg-gold data-[state=active]:text-navy">
                  <Bookmark className="h-4 w-4 mr-1" />
                  Saved ({savedArticles.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-6">
                {filteredNews.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Newspaper className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="font-semibold text-lg mb-2">No articles found</h3>
                      <p className="text-muted-foreground text-center">
                        {activeTab === 'saved' 
                          ? 'Save articles to read them later'
                          : 'No news in this category'}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {filteredNews.map((item) => {
                      const CategoryIcon = categoryConfig[item.category].icon;
                      return (
                        <Card key={item.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4 md:p-6">
                            <div className="flex flex-col md:flex-row gap-4">
                              <div className="flex-1 space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge 
                                    variant="outline" 
                                    className={categoryConfig[item.category].color}
                                  >
                                    <CategoryIcon className="h-3 w-3 mr-1" />
                                    {categoryConfig[item.category].label}
                                  </Badge>
                                  {item.isBreaking && (
                                    <Badge className="bg-red-500 text-white">Breaking</Badge>
                                  )}
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                                    <Clock className="h-3 w-3" />
                                    {format(new Date(item.date), 'MMM d, yyyy')}
                                  </div>
                                </div>
                                
                                <h3 className="font-display font-semibold text-lg leading-tight">
                                  {item.title}
                                </h3>
                                
                                <p className="text-muted-foreground text-sm line-clamp-2">
                                  {item.summary}
                                </p>
                                
                                <div className="flex items-center justify-between pt-2">
                                  <span className="text-xs text-muted-foreground">
                                    Source: {item.source}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => toggleSave(item.id)}
                                      className={savedArticles.includes(item.id) ? 'text-gold' : ''}
                                    >
                                      <Bookmark className={`h-4 w-4 ${savedArticles.includes(item.id) ? 'fill-current' : ''}`} />
                                    </Button>
                                    {item.url && (
                                      <Button variant="ghost" size="sm" asChild>
                                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                                          <ExternalLink className="h-4 w-4" />
                                        </a>
                                      </Button>
                                    )}
                                    {item.url && (
                                      <Button variant="outline" size="sm" asChild>
                                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                                          Read More
                                        </a>
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Trending Topics */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-gold" />
                  Trending Legal Topics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {['BNS 2023', 'Digital Privacy', 'Property Rights', 'Consumer Protection', 'Labour Codes', 'SEBI Regulations', 'Electoral Bonds', 'AI in Law'].map((topic) => (
                    <Badge key={topic} variant="outline" className="cursor-pointer hover:bg-muted">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}
