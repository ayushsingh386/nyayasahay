import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/hooks/useLanguage';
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
  Bookmark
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

const mockNews: NewsItem[] = [
  {
    id: '1',
    title: 'Supreme Court Rules on Fundamental Right to Privacy in Digital Age',
    summary: 'In a landmark judgment, the Supreme Court has expanded the scope of Article 21 to include digital privacy as a fundamental right, with significant implications for data protection laws.',
    category: 'supreme_court',
    date: '2026-01-04',
    source: 'Live Law',
    isBreaking: true,
  },
  {
    id: '2',
    title: 'New Criminal Law Reforms: BNS, BNSS, and BSA Come Into Effect',
    summary: 'The Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita, and Bharatiya Sakshya Adhiniyam are now in full effect, replacing the colonial-era IPC, CrPC, and Evidence Act.',
    category: 'legislation',
    date: '2026-01-03',
    source: 'Bar & Bench',
  },
  {
    id: '3',
    title: 'Delhi High Court Issues Guidelines on AI in Legal Practice',
    summary: 'The Delhi High Court has released comprehensive guidelines on the use of artificial intelligence tools in legal research and drafting, emphasizing verification requirements.',
    category: 'high_court',
    date: '2026-01-02',
    source: 'Indian Express',
  },
  {
    id: '4',
    title: 'Government Proposes Amendments to Consumer Protection Act',
    summary: 'The Ministry of Consumer Affairs has proposed significant amendments to strengthen consumer rights in e-commerce transactions and digital services.',
    category: 'policy',
    date: '2026-01-02',
    source: 'Economic Times',
  },
  {
    id: '5',
    title: 'SEBI Introduces New Regulations for Investor Protection',
    summary: 'The Securities and Exchange Board of India has announced new regulations aimed at enhancing investor protection and market transparency.',
    category: 'general',
    date: '2026-01-01',
    source: 'Mint',
  },
  {
    id: '6',
    title: 'Karnataka High Court Landmark Ruling on Property Rights',
    summary: 'The Karnataka High Court has delivered a significant judgment clarifying property rights of women in ancestral property, setting new precedent.',
    category: 'high_court',
    date: '2025-12-31',
    source: 'Deccan Herald',
  },
  {
    id: '7',
    title: 'New Labour Code Implementation Guidelines Released',
    summary: 'The Ministry of Labour has released detailed implementation guidelines for the new Labour Codes, affecting millions of workers across India.',
    category: 'policy',
    date: '2025-12-30',
    source: 'Business Standard',
  },
  {
    id: '8',
    title: 'Supreme Court Constitution Bench to Hear Electoral Bonds Case',
    summary: 'A five-judge Constitution Bench will examine the constitutional validity of the electoral bonds scheme in the upcoming term.',
    category: 'supreme_court',
    date: '2025-12-29',
    source: 'The Hindu',
  },
];

const categoryConfig: Record<NewsItem['category'], { label: string; icon: React.ElementType; color: string }> = {
  supreme_court: { label: 'Supreme Court', icon: Scale, color: 'bg-red-500/10 text-red-600 border-red-500/20' },
  high_court: { label: 'High Court', icon: Gavel, color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  legislation: { label: 'Legislation', icon: FileText, color: 'bg-green-500/10 text-green-600 border-green-500/20' },
  policy: { label: 'Policy', icon: Building2, color: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
  general: { label: 'General', icon: Newspaper, color: 'bg-gray-500/10 text-gray-600 border-gray-500/20' },
};

export default function LegalNews() {
  const { t } = useLanguage();
  const [news, setNews] = useState<NewsItem[]>(mockNews);
  const [activeTab, setActiveTab] = useState('all');
  const [savedArticles, setSavedArticles] = useState<string[]>([]);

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

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">{t('news.title')}</h1>
            <p className="text-muted-foreground mt-1">{t('news.subtitle')}</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Bell className="h-4 w-4" />
            Subscribe to Alerts
          </Button>
        </div>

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
                                <Button variant="outline" size="sm">
                                  Read More
                                </Button>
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
      </div>
    </Layout>
  );
}
