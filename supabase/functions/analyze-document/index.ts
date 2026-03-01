import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limit configuration: 10 requests per hour per user
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_WINDOW_MINUTES = 60;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 1. Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Verify token with Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Supabase configuration missing");
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const token = authHeader.replace('Bearer ', '');
    let userId: string;
    
    try {
      const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
      if (claimsError || !claimsData?.claims) {
        throw new Error('Claims failed');
      }
      userId = claimsData.claims.sub;
    } catch {
      // Fallback to getUser
      const { data: userData, error: userError } = await supabaseClient.auth.getUser();
      if (userError || !userData?.user) {
        return new Response(
          JSON.stringify({ error: 'Invalid or expired token' }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      userId = userData.user.id;
    }
    
    console.log("Authenticated user for document analysis:", userId);

    // 3. Check rate limit using service role client
    if (supabaseServiceKey) {
      const serviceClient = createClient(supabaseUrl, supabaseServiceKey);
      
      const { data: isAllowed, error: rateLimitError } = await serviceClient.rpc('check_rate_limit', {
        p_user_id: userId,
        p_function_name: 'analyze-document',
        p_max_requests: RATE_LIMIT_MAX_REQUESTS,
        p_window_minutes: RATE_LIMIT_WINDOW_MINUTES
      });

      if (rateLimitError) {
        console.error("Rate limit check error:", rateLimitError);
        // Continue without rate limiting if check fails
      } else if (!isAllowed) {
        console.log(`Rate limit exceeded for user ${userId}`);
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

    // 4. Parse and validate request body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!body || typeof body !== 'object') {
      return new Response(
        JSON.stringify({ error: "Request body must be an object" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { documentText, fileName } = body as { documentText?: unknown; fileName?: unknown };

    // Validate documentText
    if (!documentText || typeof documentText !== 'string') {
      return new Response(
        JSON.stringify({ error: "documentText is required and must be a string" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (documentText.length === 0) {
      return new Response(
        JSON.stringify({ error: "documentText cannot be empty" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (documentText.length > 100000) {
      return new Response(
        JSON.stringify({ error: "Document text too large (max 100,000 characters)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate and sanitize fileName
    let sanitizedFileName = "document";
    if (fileName !== undefined) {
      if (typeof fileName !== 'string') {
        return new Response(
          JSON.stringify({ error: "fileName must be a string" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (fileName.length > 255) {
        return new Response(
          JSON.stringify({ error: "fileName too long (max 255 characters)" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      // Sanitize filename to prevent injection
      sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._\- ]/g, '_').substring(0, 100);
    }

    console.log(`Analyzing document for user ${userId}, length: ${documentText.length}`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `You are an expert Indian legal document analyzer. Extract key information concisely.

RESPONSE FORMAT RULES (VERY IMPORTANT):
- DO NOT use asterisks (*) or bold/italic markdown formatting
- Keep all text plain and simple
- Be concise and to the point
- No special formatting, just plain text

For each document, provide:
1. Summary (2-3 short paragraphs, plain text)
2. Document type
3. Key provisions with brief implications
4. Legal citations (Acts, Sections, Case Laws)
5. Important dates
6. Parties and roles
7. Key obligations
8. Potential risks
9. Applicable Indian laws

Reference these laws when applicable: Constitution of India, IPC, CPC, CrPC, Indian Evidence Act, Indian Contract Act, Transfer of Property Act, Consumer Protection Act, RTI Act, Domestic Violence Act, Hindu Marriage Act, Special Marriage Act.

Be precise and use plain text only.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { 
            role: "user", 
            content: `Analyze the following legal document titled "${sanitizedFileName}":\n\n${documentText.substring(0, 50000)}` 
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_legal_analysis",
              description: "Extract structured legal analysis from a document",
              parameters: {
                type: "object",
                properties: {
                  summary: { 
                    type: "string", 
                    description: "Comprehensive summary of the document (2-3 paragraphs)" 
                  },
                  documentType: { 
                    type: "string", 
                    description: "Type of legal document" 
                  },
                  keyProvisions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string", description: "Title of the provision/clause" },
                        content: { type: "string", description: "Description of what this provision covers" },
                        implications: { type: "string", description: "Legal implications of this provision" }
                      },
                      required: ["title", "content"]
                    },
                    description: "Key legal provisions and clauses"
                  },
                  citations: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        reference: { type: "string", description: "The citation (e.g., Section 302 IPC)" },
                        context: { type: "string", description: "How it's used in the document" },
                        lawName: { type: "string", description: "Full name of the law/act" }
                      },
                      required: ["reference", "lawName"]
                    },
                    description: "Legal citations found in the document"
                  },
                  parties: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", description: "Name or designation of the party" },
                        role: { type: "string", description: "Role in the document (e.g., Plaintiff, Defendant, Lessor)" }
                      },
                      required: ["name", "role"]
                    },
                    description: "Parties mentioned in the document"
                  },
                  importantDates: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        date: { type: "string", description: "The date" },
                        significance: { type: "string", description: "What this date represents" }
                      },
                      required: ["date", "significance"]
                    },
                    description: "Important dates and deadlines"
                  },
                  obligations: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        party: { type: "string", description: "Who has this obligation" },
                        obligation: { type: "string", description: "Description of the obligation" }
                      },
                      required: ["party", "obligation"]
                    },
                    description: "Key obligations of parties"
                  },
                  risks: {
                    type: "array",
                    items: {
                      type: "string",
                      description: "A potential legal risk or concern"
                    },
                    description: "Potential legal risks or concerns"
                  },
                  applicableLaws: {
                    type: "array",
                    items: {
                      type: "string",
                      description: "Name of an applicable law"
                    },
                    description: "Indian laws and statutes applicable to this document"
                  }
                },
                required: ["summary", "documentType", "keyProvisions", "citations", "applicableLaws"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "extract_legal_analysis" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "API credits exhausted. Please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to analyze document" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall) {
      console.error("No analysis returned from AI");
      return new Response(
        JSON.stringify({ error: "Failed to analyze document" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const analysis = JSON.parse(toolCall.function.arguments);

    return new Response(
      JSON.stringify({ analysis }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Document analysis error:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred while analyzing the document" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
