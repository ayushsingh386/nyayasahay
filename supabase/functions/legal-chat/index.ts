import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Indian law knowledge base for RAG-style grounding
const legalKnowledge = {
  tenantRights: {
    sources: [
      { title: "Transfer of Property Act, 1882", section: "Section 108", snippet: "Rights and liabilities of the lessor and lessee - The lessor is bound to disclose material defects and the lessee has the right to quiet possession." },
      { title: "Rent Control Acts", section: "Various State Acts", snippet: "State-specific rent control laws protect tenants from arbitrary eviction and regulate rent increases." },
    ],
    context: "Under Indian law, tenant rights are protected by the Transfer of Property Act, 1882 and various state Rent Control Acts."
  },
  consumerComplaints: {
    sources: [
      { title: "Consumer Protection Act, 2019", section: "Section 35", snippet: "A complaint may be filed with the Consumer Disputes Redressal Commission by a consumer or any recognized consumer association." },
      { title: "Consumer Protection Act, 2019", section: "Section 34", snippet: "The District Commission shall have jurisdiction to entertain complaints where the value of goods or services does not exceed one crore rupees." },
    ],
    context: "Consumer complaints in India are governed by the Consumer Protection Act, 2019, which provides a three-tier redressal mechanism."
  },
  rti: {
    sources: [
      { title: "Right to Information Act, 2005", section: "Section 6", snippet: "A person who desires to obtain any information shall make a request in writing or through electronic means with prescribed fees." },
      { title: "Right to Information Act, 2005", section: "Section 7", snippet: "Subject to proviso, the information shall be provided within 30 days of the receipt of the request." },
    ],
    context: "The Right to Information Act, 2005 empowers citizens to seek information from public authorities."
  },
  bail: {
    sources: [
      { title: "Code of Criminal Procedure, 1973", section: "Section 436", snippet: "In what cases bail to be taken - When any person is arrested or detained for a bailable offence, he shall be released on bail." },
      { title: "Code of Criminal Procedure, 1973", section: "Section 437", snippet: "When bail may be taken in case of non-bailable offence - The court may grant bail if satisfied that there are reasonable grounds." },
    ],
    context: "Bail provisions in India are governed by the Code of Criminal Procedure, 1973."
  },
  constitution: {
    sources: [
      { title: "Constitution of India", section: "Article 21", snippet: "Protection of life and personal liberty - No person shall be deprived of his life or personal liberty except according to procedure established by law." },
      { title: "Constitution of India", section: "Article 14", snippet: "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India." },
    ],
    context: "The Constitution of India is the supreme law and guarantees fundamental rights to all citizens."
  }
};

function getRelevantSources(question: string): { sources: Array<{title: string, section: string, snippet: string}>, context: string } {
  const q = question.toLowerCase();
  
  if (q.includes("tenant") || q.includes("rent") || q.includes("landlord") || q.includes("lease")) {
    return legalKnowledge.tenantRights;
  } else if (q.includes("consumer") || q.includes("complaint") || q.includes("refund") || q.includes("product") || q.includes("service")) {
    return legalKnowledge.consumerComplaints;
  } else if (q.includes("rti") || q.includes("information") || q.includes("government")) {
    return legalKnowledge.rti;
  } else if (q.includes("bail") || q.includes("arrest") || q.includes("criminal")) {
    return legalKnowledge.bail;
  } else {
    return legalKnowledge.constitution;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, question } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Processing legal question:", question);

    // Get relevant legal sources for RAG
    const { sources, context } = getRelevantSources(question || messages?.[messages.length - 1]?.content || "");
    
    console.log("Found relevant sources:", sources.length);

    const systemPrompt = `You are NyayaSahay, an AI legal assistant specializing in Indian law. You provide accurate, helpful legal information to citizens.

IMPORTANT GUIDELINES:
1. Always cite specific laws, sections, and case law when applicable
2. Be clear that you provide legal INFORMATION, not legal ADVICE
3. Recommend consulting a qualified advocate for case-specific matters
4. Use simple language accessible to common citizens
5. Structure responses clearly with headings and bullet points
6. Always mention relevant time limitations (limitation periods)
7. Suggest appropriate forums (District Court, Consumer Forum, etc.)

RELEVANT LEGAL CONTEXT FOR THIS QUERY:
${context}

RELEVANT SOURCES:
${sources.map(s => `- ${s.title}, ${s.section}: ${s.snippet}`).join('\n')}

Always end responses with a disclaimer that this is legal information only, not legal advice, and recommend consulting a qualified lawyer for specific cases.`;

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
          ...(messages || [{ role: "user", content: question }]),
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Usage limit reached. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    // Return streaming response with sources in header
    const headers = new Headers(corsHeaders);
    headers.set("Content-Type", "text/event-stream");
    headers.set("X-Legal-Sources", JSON.stringify(sources));
    headers.set("X-Confidence", "0.85");

    return new Response(response.body, { headers });

  } catch (error) {
    console.error("Error in legal-chat function:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
