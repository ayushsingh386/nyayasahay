import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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

const VALID_CATEGORIES = ['all', 'supreme_court', 'high_court', 'legislation', 'policy'] as const;
type CategoryFilter = typeof VALID_CATEGORIES[number];

function isValidCategory(value: unknown): value is CategoryFilter {
  return typeof value === 'string' && VALID_CATEGORIES.includes(value as CategoryFilter);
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

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    
    if (!supabaseUrl || !supabaseAnonKey) {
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

    // 2. Check rate limit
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
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.', retryAfter: RATE_LIMIT_WINDOW_MINUTES * 60 }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(RATE_LIMIT_WINDOW_MINUTES * 60) } }
        );
      }
    }

    // 3. Parse category filter
    let categoryFilter: CategoryFilter = 'all';
    try {
      const body = await req.json();
      if (body.category !== undefined && isValidCategory(body.category)) {
        categoryFilter = body.category;
      }
    } catch { /* default */ }

    console.log("Fetching Indian legal news for user:", user.id, "category:", categoryFilter);

    // 4. Build search query
    let searchContext = "latest Indian legal news including Supreme Court judgments, High Court rulings, new legislation, and legal policy changes";
    if (categoryFilter === 'supreme_court') searchContext = "latest Supreme Court of India judgments and rulings";
    else if (categoryFilter === 'high_court') searchContext = "latest High Court judgments in India";
    else if (categoryFilter === 'legislation') searchContext = "latest Indian legislation, bills, and acts";
    else if (categoryFilter === 'policy') searchContext = "latest Indian legal policy and regulatory changes";

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const today = new Date().toISOString().split('T')[0];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are an Indian legal news generator. Generate realistic, plausible legal news items based on current Indian legal topics and trends. Today's date is ${today}.

Return a JSON array of 8 news items. Each item must have:
- title: Short headline (no markdown, no asterisks)
- summary: 1-2 sentence summary (plain text)
- category: One of "supreme_court", "high_court", "legislation", "policy", "general"
- date: Recent date in YYYY-MM-DD format (within last 7 days from today)
- source: News source name (e.g., "Live Law", "Bar & Bench", "The Hindu", "Indian Express")
- isBreaking: boolean (true for 0-1 items max)

Return ONLY the JSON array, no other text.`
          },
          {
            role: "user",
            content: `Generate 8 recent Indian legal news items about: ${searchContext}. Make them realistic, topical, and varied. Use dates close to ${today}.`
          }
        ],
        temperature: 0.7,
        max_tokens: 3000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: 'Failed to fetch news' }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    let newsItems: NewsItem[] = [];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        newsItems = parsed.map((item: any, index: number) => ({
          id: `news-${Date.now()}-${index}`,
          title: (item.title || "").replace(/\*/g, ''),
          summary: (item.summary || "").replace(/\*/g, ''),
          category: ['supreme_court', 'high_court', 'legislation', 'policy', 'general'].includes(item.category) ? item.category : 'general',
          date: item.date || today,
          source: item.source || 'Legal News',
          url: item.url || undefined,
          isBreaking: item.isBreaking || false,
        }));
      }
    } catch (parseError) {
      console.error("Failed to parse news JSON:", parseError);
      newsItems = [{
        id: `news-${Date.now()}`,
        title: "Latest Legal News Updates",
        summary: content.replace(/\*/g, '').slice(0, 300),
        category: 'general',
        date: today,
        source: 'Legal News',
        isBreaking: false,
      }];
    }

    console.log(`Returning ${newsItems.length} news items for user:`, user.id);

    return new Response(JSON.stringify({ 
      news: newsItems,
      updatedAt: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in legal-news function:", error);
    return new Response(JSON.stringify({ error: 'An unexpected error occurred', news: [] }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
