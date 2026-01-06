import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

function categorizeNews(title: string, summary: string): NewsItem['category'] {
  const text = (title + ' ' + summary).toLowerCase();
  
  if (text.includes('supreme court') || text.includes('apex court') || text.includes('constitution bench')) {
    return 'supreme_court';
  } else if (text.includes('high court') || text.includes('hc ') || text.includes('delhi hc') || text.includes('bombay hc')) {
    return 'high_court';
  } else if (text.includes('bill') || text.includes('act') || text.includes('amendment') || text.includes('legislation') || text.includes('parliament')) {
    return 'legislation';
  } else if (text.includes('policy') || text.includes('government') || text.includes('ministry') || text.includes('regulation') || text.includes('sebi') || text.includes('rbi')) {
    return 'policy';
  }
  return 'general';
}

function extractSource(citation: string): string {
  try {
    const url = new URL(citation);
    const hostname = url.hostname.replace('www.', '');
    // Map common domains to readable names
    const sourceMap: Record<string, string> = {
      'livelaw.in': 'Live Law',
      'barandbench.com': 'Bar & Bench',
      'thehindu.com': 'The Hindu',
      'economictimes.indiatimes.com': 'Economic Times',
      'indianexpress.com': 'Indian Express',
      'hindustantimes.com': 'Hindustan Times',
      'business-standard.com': 'Business Standard',
      'moneycontrol.com': 'Moneycontrol',
      'livemint.com': 'Mint',
      'scobserver.in': 'SC Observer',
      'lawbeat.in': 'LawBeat',
      'legalbites.in': 'Legal Bites',
    };
    return sourceMap[hostname] || hostname.split('.')[0].charAt(0).toUpperCase() + hostname.split('.')[0].slice(1);
  } catch {
    return 'Legal News';
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    
    if (!PERPLEXITY_API_KEY) {
      console.error("PERPLEXITY_API_KEY is not configured");
      throw new Error("PERPLEXITY_API_KEY is not configured");
    }

    // Parse optional category filter from request
    let categoryFilter = 'all';
    try {
      const body = await req.json();
      categoryFilter = body.category || 'all';
    } catch {
      // No body or invalid JSON, use default
    }

    console.log("Fetching Indian legal news, category:", categoryFilter);

    // Build search query based on category
    let searchQuery = "Latest Indian legal news updates today including Supreme Court judgments, High Court rulings, new legislation, legal policy changes, and important legal developments in India";
    
    if (categoryFilter === 'supreme_court') {
      searchQuery = "Latest Supreme Court of India judgments and rulings today";
    } else if (categoryFilter === 'high_court') {
      searchQuery = "Latest High Court judgments and orders in India today Delhi Bombay Madras Karnataka";
    } else if (categoryFilter === 'legislation') {
      searchQuery = "Latest Indian legislation bills acts amendments passed in Parliament";
    } else if (categoryFilter === 'policy') {
      searchQuery = "Latest Indian legal policy changes government regulations SEBI RBI guidelines";
    }

    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          {
            role: "system",
            content: `You are a legal news aggregator for Indian law. Return a JSON array of 8-10 recent legal news items. Each item must have:
- title: Clear, concise news headline
- summary: 2-3 sentence summary of the news
- date: Date in YYYY-MM-DD format (use recent dates, within last 7 days)
- isBreaking: boolean, true only for major breaking news

Return ONLY valid JSON array, no other text. Example:
[{"title":"...","summary":"...","date":"2026-01-05","isBreaking":false}]`
          },
          {
            role: "user",
            content: searchQuery
          }
        ],
        temperature: 0.3,
        max_tokens: 2000,
        search_recency_filter: "week",
        search_domain_filter: [
          "livelaw.in",
          "barandbench.com",
          "thehindu.com",
          "indianexpress.com",
          "economictimes.indiatimes.com",
          "scobserver.in"
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Perplexity API error:", response.status, errorText);
      throw new Error(`Perplexity API error: ${response.status}`);
    }

    const data = await response.json();
    console.log("Perplexity response received");

    const content = data.choices?.[0]?.message?.content || "";
    const citations = data.citations || [];

    // Parse the JSON response
    let newsItems: NewsItem[] = [];
    try {
      // Extract JSON array from response (handle potential text around it)
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        newsItems = parsed.map((item: { title: string; summary: string; date?: string; isBreaking?: boolean }, index: number) => ({
          id: `news-${Date.now()}-${index}`,
          title: item.title,
          summary: item.summary,
          category: categorizeNews(item.title, item.summary),
          date: item.date || new Date().toISOString().split('T')[0],
          source: citations[index] ? extractSource(citations[index]) : 'Legal News',
          url: citations[index] || undefined,
          isBreaking: item.isBreaking || false,
        }));
      }
    } catch (parseError) {
      console.error("Failed to parse news JSON:", parseError);
      // Fallback: create a single news item from the content
      newsItems = [{
        id: `news-${Date.now()}`,
        title: "Latest Legal News Updates",
        summary: content.slice(0, 300) + "...",
        category: 'general',
        date: new Date().toISOString().split('T')[0],
        source: citations[0] ? extractSource(citations[0]) : 'Legal News',
        url: citations[0] || undefined,
        isBreaking: false,
      }];
    }

    console.log(`Returning ${newsItems.length} news items`);

    return new Response(JSON.stringify({ 
      news: newsItems,
      citations: citations,
      updatedAt: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in legal-news function:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error",
      news: []
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
