import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit configuration: 10 requests per hour per user
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_WINDOW_MINUTES = 60;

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

// Valid categories for input validation
const VALID_CATEGORIES = ['all', 'supreme_court', 'high_court', 'legislation', 'policy'] as const;
type CategoryFilter = typeof VALID_CATEGORIES[number];

function isValidCategory(value: unknown): value is CategoryFilter {
  return typeof value === 'string' && VALID_CATEGORIES.includes(value as CategoryFilter);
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
    // 1. Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized - Please log in to access news' }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Verify token with Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Supabase configuration missing");
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Check rate limit using service role client
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (supabaseServiceKey) {
      const serviceClient = createClient(supabaseUrl, supabaseServiceKey);
      
      const { data: isAllowed, error: rateLimitError } = await serviceClient.rpc('check_rate_limit', {
        p_user_id: user.id,
        p_function_name: 'legal-news',
        p_max_requests: RATE_LIMIT_MAX_REQUESTS,
        p_window_minutes: RATE_LIMIT_WINDOW_MINUTES
      });

      if (rateLimitError) {
        console.error("Rate limit check error:", rateLimitError);
      } else if (!isAllowed) {
        console.log(`Rate limit exceeded for user ${user.id}`);
        return new Response(
          JSON.stringify({ 
            error: 'Rate limit exceeded. Please try again later.',
            retryAfter: RATE_LIMIT_WINDOW_MINUTES * 60
          }),
          { 
            status: 429, 
            headers: { 
              ...corsHeaders, 
              "Content-Type": "application/json",
              "Retry-After": String(RATE_LIMIT_WINDOW_MINUTES * 60)
            } 
          }
        );
      }
    }

    // 4. Validate input - category filter
    let categoryFilter: CategoryFilter = 'all';
    try {
      const body = await req.json();
      if (body.category !== undefined) {
        if (!isValidCategory(body.category)) {
          return new Response(JSON.stringify({ 
            error: 'Invalid category. Must be one of: ' + VALID_CATEGORIES.join(', ') 
          }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        categoryFilter = body.category;
      }
    } catch {
      // No body or invalid JSON, use default
    }

    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    
    if (!PERPLEXITY_API_KEY) {
      console.error("PERPLEXITY_API_KEY is not configured");
      return new Response(JSON.stringify({ error: 'News service not configured' }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Fetching Indian legal news for user:", user.id, "category:", categoryFilter);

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
            content: `You are a legal news aggregator for Indian law. Return a JSON array of 8-10 recent legal news items.

IMPORTANT RULES:
- DO NOT use asterisks (*) or any markdown formatting in titles or summaries
- Keep titles short and clear (plain text only)
- Summaries should be 1-2 sentences, plain text, no formatting

Each item must have:
- title: Clear, concise news headline (no asterisks or formatting)
- summary: 1-2 sentence summary (plain text, no formatting)
- date: YYYY-MM-DD format (within last 7 days)
- isBreaking: boolean, true only for major breaking news

Return ONLY valid JSON array, no other text.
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
      return new Response(JSON.stringify({ error: 'Failed to fetch news' }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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

    console.log(`Returning ${newsItems.length} news items for user:`, user.id);

    // Send email notifications to subscribed users for breaking news
    const breakingNews = newsItems.filter(item => item.isBreaking);
    if (breakingNews.length > 0) {
      const supabaseServiceClient = createClient(
        supabaseUrl,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      );

      for (const news of breakingNews) {
        try {
          await supabaseServiceClient.functions.invoke('send-notification-email', {
            body: {
              type: 'news',
              category: news.category,
              title: news.title,
              summary: news.summary,
            },
          });
          console.log('Sent email notification for breaking news:', news.title);
        } catch (emailError) {
          console.error('Failed to send news email notification:', emailError);
        }
      }
    }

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
      error: 'An unexpected error occurred',
      news: []
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
