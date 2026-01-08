import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Comprehensive Indian law knowledge base for RAG-style grounding
const legalKnowledge = {
  constitution: {
    sources: [
      { title: "Constitution of India", section: "Article 14", snippet: "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India." },
      { title: "Constitution of India", section: "Article 19", snippet: "All citizens shall have the right to freedom of speech and expression, to assemble peaceably, to form associations, to move freely throughout India, to reside and settle in any part of India, and to practice any profession." },
      { title: "Constitution of India", section: "Article 21", snippet: "Protection of life and personal liberty - No person shall be deprived of his life or personal liberty except according to procedure established by law." },
      { title: "Constitution of India", section: "Article 32", snippet: "Right to Constitutional Remedies - The right to move the Supreme Court for enforcement of fundamental rights." },
    ],
    context: "The Constitution of India is the supreme law that lays down the framework defining fundamental political principles, establishes the structure, procedures, powers and duties of government institutions, and sets out fundamental rights, directive principles, and the duties of citizens."
  },
  criminalLaw: {
    sources: [
      { title: "Indian Penal Code, 1860", section: "Section 302", snippet: "Punishment for murder - Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine." },
      { title: "Indian Penal Code, 1860", section: "Section 420", snippet: "Cheating and dishonestly inducing delivery of property - Punishment with imprisonment up to 7 years and fine." },
      { title: "Indian Penal Code, 1860", section: "Section 498A", snippet: "Husband or relative of husband subjecting a woman to cruelty - Punishment with imprisonment up to 3 years and fine." },
      { title: "Criminal Procedure Code, 1973", section: "Section 154", snippet: "Every information relating to the commission of a cognizable offence shall be reduced to writing by the officer in charge of the police station (FIR)." },
      { title: "Criminal Procedure Code, 1973", section: "Section 436", snippet: "In bailable offences, the accused has the right to be released on bail." },
      { title: "Criminal Procedure Code, 1973", section: "Section 437", snippet: "When bail may be taken in case of non-bailable offence - The court may grant bail if satisfied that there are reasonable grounds." },
    ],
    context: "The Indian Penal Code, 1860 covers all substantive aspects of criminal law. The Criminal Procedure Code, 1973 provides the machinery for investigation of crime, apprehension of suspected criminals, collection of evidence, determination of guilt or innocence, and imposition of penalties."
  },
  civilProcedure: {
    sources: [
      { title: "Code of Civil Procedure, 1908", section: "Section 9", snippet: "Courts shall have jurisdiction to try all suits of a civil nature excepting suits of which their cognizance is either expressly or impliedly barred." },
      { title: "Code of Civil Procedure, 1908", section: "Order VII Rule 1", snippet: "The plaint shall contain particulars of the cause of action, relief claimed, and amount of claim." },
      { title: "Code of Civil Procedure, 1908", section: "Section 96", snippet: "An appeal shall lie from every decree passed by any Court exercising original jurisdiction to the Court authorized to hear appeals." },
    ],
    context: "The Code of Civil Procedure, 1908 governs the functioning of civil courts in India. It sets out the rules and procedures for filing civil cases, their adjudication, and execution of decrees and orders."
  },
  evidence: {
    sources: [
      { title: "Indian Evidence Act, 1872", section: "Section 3", snippet: "Definitions of fact, relevant fact, document, evidence, proved, disproved, and not proved." },
      { title: "Indian Evidence Act, 1872", section: "Section 101", snippet: "Whoever desires any Court to give judgment as to any legal right shall prove that those facts exist (burden of proof)." },
      { title: "Indian Evidence Act, 1872", section: "Section 24-26", snippet: "Confessions made under inducement, threat, or promise are not relevant. Confession to police officer is not provable." },
    ],
    context: "The Indian Evidence Act, 1872 governs the admissibility of evidence in Indian courts. It deals with the rules of evidence, burden of proof, relevancy of facts, admissions, confessions, and other related matters."
  },
  contracts: {
    sources: [
      { title: "Indian Contract Act, 1872", section: "Section 2", snippet: "When one person signifies to another his willingness to do or abstain from doing anything, with a view to obtaining the assent of that other to such act or abstinence, he is said to make a proposal." },
      { title: "Indian Contract Act, 1872", section: "Section 10", snippet: "All agreements are contracts if they are made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object." },
      { title: "Indian Contract Act, 1872", section: "Section 73", snippet: "Compensation for loss or damage caused by breach of contract." },
    ],
    context: "The Indian Contract Act, 1872 governs contract formation and enforcement in India. It outlines the framework for business transactions and is critical for commercial law in the country."
  },
  property: {
    sources: [
      { title: "Transfer of Property Act, 1882", section: "Section 5", snippet: "Transfer of property means an act by which a living person conveys property to another living person or to himself." },
      { title: "Transfer of Property Act, 1882", section: "Section 54", snippet: "Sale is a transfer of ownership in exchange for a price paid or promised." },
      { title: "Transfer of Property Act, 1882", section: "Section 108", snippet: "Rights and liabilities of the lessor and lessee - The lessor is bound to disclose material defects and the lessee has the right to quiet possession." },
      { title: "Specific Relief Act, 1963", section: "Section 10", snippet: "Specific performance of a contract shall be enforced when there exists no standard for ascertaining actual damage." },
      { title: "Specific Relief Act, 1963", section: "Section 36", snippet: "Preventive relief is granted by way of injunction, temporary or perpetual." },
    ],
    context: "The Transfer of Property Act, 1882 regulates the transfer of property between living persons. The Specific Relief Act, 1963 provides for specific relief to persons for enforcing individual civil rights including recovery of possession and specific performance of contracts."
  },
  consumerRights: {
    sources: [
      { title: "Consumer Protection Act, 2019", section: "Section 2(7)", snippet: "Consumer means any person who buys goods or hires services for consideration which has been paid or promised." },
      { title: "Consumer Protection Act, 2019", section: "Section 34", snippet: "The District Commission shall have jurisdiction to entertain complaints where the value of goods or services does not exceed one crore rupees." },
      { title: "Consumer Protection Act, 2019", section: "Section 35", snippet: "A complaint may be filed with the Consumer Disputes Redressal Commission by a consumer or any recognized consumer association." },
      { title: "Consumer Protection Act, 2019", section: "Section 84", snippet: "Product liability action for harm caused by defective product or deficiency in service." },
    ],
    context: "The Consumer Protection Act, 2019 protects the interests of consumers by establishing authorities for timely and effective settlement of consumer disputes. It provides a three-tier redressal mechanism: District, State, and National Consumer Disputes Redressal Commissions."
  },
  rti: {
    sources: [
      { title: "Right to Information Act, 2005", section: "Section 3", snippet: "Subject to the provisions of this Act, all citizens shall have the right to information." },
      { title: "Right to Information Act, 2005", section: "Section 6", snippet: "A person who desires to obtain any information shall make a request in writing or through electronic means with prescribed fees." },
      { title: "Right to Information Act, 2005", section: "Section 7", snippet: "Subject to proviso, the information shall be provided within 30 days of the receipt of the request." },
      { title: "Right to Information Act, 2005", section: "Section 8", snippet: "Exemption from disclosure of information affecting sovereignty, security, scientific or economic interests, cabinet papers, etc." },
    ],
    context: "The Right to Information Act, 2005 mandates timely response to citizen requests for government information. It aims to promote transparency and accountability in the working of every public authority."
  },
  domesticViolence: {
    sources: [
      { title: "Protection of Women from Domestic Violence Act, 2005", section: "Section 3", snippet: "Definition of domestic violence includes physical, sexual, verbal, emotional and economic abuse." },
      { title: "Protection of Women from Domestic Violence Act, 2005", section: "Section 12", snippet: "An aggrieved person or Protection Officer may present an application to the Magistrate." },
      { title: "Protection of Women from Domestic Violence Act, 2005", section: "Section 18-22", snippet: "Protection orders, residence orders, monetary reliefs, custody orders, and compensation orders may be passed by Magistrate." },
    ],
    context: "The Protection of Women from Domestic Violence Act, 2005 provides protection to women from domestic violence. It covers those women who are or have been in a relationship with the abuser where both parties have lived together in a shared household."
  },
  familyLaw: {
    sources: [
      { title: "Hindu Marriage Act, 1955", section: "Section 5", snippet: "Conditions for a Hindu marriage - bride must be 18, bridegroom 21, neither party has a spouse living, both parties give free consent, neither party is of unsound mind." },
      { title: "Hindu Marriage Act, 1955", section: "Section 13", snippet: "Divorce may be granted on grounds of adultery, cruelty, desertion for 2 years, conversion, unsoundness of mind, leprosy, venereal disease, renunciation, or not heard alive for 7 years." },
      { title: "Special Marriage Act, 1954", section: "Section 4", snippet: "Any two persons may marry under this Act, irrespective of religion, caste, or creed." },
      { title: "Muslim Personal Law (Shariat) Application Act, 1937", section: "Section 2", snippet: "In matters of marriage, dissolution of marriage, maintenance, dower, guardianship, gifts, trusts and wakfs, the rule of decision shall be Muslim Personal Law." },
    ],
    context: "Family laws in India include the Hindu Marriage Act, 1955, Special Marriage Act, 1954, and Muslim Personal Law (Shariat) Application Act, 1937. These govern marriage, divorce, maintenance, and related matters for different communities."
  },
};

function getRelevantSources(question: string): { sources: Array<{title: string, section: string, snippet: string}>, context: string } {
  const q = question.toLowerCase();
  
  // Constitution and fundamental rights
  if (q.includes("fundamental right") || q.includes("constitution") || q.includes("article 21") || q.includes("article 14") || q.includes("article 19") || q.includes("writ") || q.includes("habeas corpus")) {
    return legalKnowledge.constitution;
  }
  // Criminal law
  else if (q.includes("murder") || q.includes("theft") || q.includes("cheating") || q.includes("fir") || q.includes("bail") || q.includes("arrest") || q.includes("criminal") || q.includes("ipc") || q.includes("crpc") || q.includes("498a") || q.includes("dowry")) {
    return legalKnowledge.criminalLaw;
  }
  // Civil procedure
  else if (q.includes("civil suit") || q.includes("plaint") || q.includes("appeal") || q.includes("civil court") || q.includes("decree") || q.includes("cpc")) {
    return legalKnowledge.civilProcedure;
  }
  // Evidence
  else if (q.includes("evidence") || q.includes("witness") || q.includes("testimony") || q.includes("confession") || q.includes("burden of proof") || q.includes("admissible")) {
    return legalKnowledge.evidence;
  }
  // Contracts
  else if (q.includes("contract") || q.includes("agreement") || q.includes("breach") || q.includes("consideration") || q.includes("void") || q.includes("voidable")) {
    return legalKnowledge.contracts;
  }
  // Property law
  else if (q.includes("property") || q.includes("tenant") || q.includes("rent") || q.includes("landlord") || q.includes("lease") || q.includes("sale deed") || q.includes("transfer") || q.includes("injunction") || q.includes("specific performance")) {
    return legalKnowledge.property;
  }
  // Consumer rights
  else if (q.includes("consumer") || q.includes("refund") || q.includes("product") || q.includes("service") || q.includes("defective") || q.includes("e-commerce") || q.includes("online shopping")) {
    return legalKnowledge.consumerRights;
  }
  // RTI
  else if (q.includes("rti") || q.includes("right to information") || q.includes("government information") || q.includes("public authority") || q.includes("pio")) {
    return legalKnowledge.rti;
  }
  // Domestic violence
  else if (q.includes("domestic violence") || q.includes("abuse") || q.includes("protection order") || q.includes("women protection")) {
    return legalKnowledge.domesticViolence;
  }
  // Family law
  else if (q.includes("marriage") || q.includes("divorce") || q.includes("maintenance") || q.includes("custody") || q.includes("hindu") || q.includes("muslim") || q.includes("special marriage") || q.includes("alimony")) {
    return legalKnowledge.familyLaw;
  }
  // Default to constitution
  else {
    return legalKnowledge.constitution;
  }
}

// Input validation helper
function validateInput(body: unknown): { valid: boolean; error?: string; messages?: Array<{role: string; content: string}>; question?: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const { messages, question } = body as { messages?: unknown; question?: unknown };

  // Validate messages array if provided
  if (messages !== undefined) {
    if (!Array.isArray(messages)) {
      return { valid: false, error: 'Messages must be an array' };
    }
    if (messages.length > 50) {
      return { valid: false, error: 'Too many messages (max 50)' };
    }
    for (const msg of messages) {
      if (!msg || typeof msg !== 'object') {
        return { valid: false, error: 'Invalid message format' };
      }
      if (typeof msg.role !== 'string' || !['user', 'assistant', 'system'].includes(msg.role)) {
        return { valid: false, error: 'Invalid message role' };
      }
      if (typeof msg.content !== 'string') {
        return { valid: false, error: 'Message content must be a string' };
      }
      if (msg.content.length > 10000) {
        return { valid: false, error: 'Message content too long (max 10000 characters)' };
      }
    }
  }

  // Validate question if provided
  if (question !== undefined) {
    if (typeof question !== 'string') {
      return { valid: false, error: 'Question must be a string' };
    }
    if (question.length > 5000) {
      return { valid: false, error: 'Question too long (max 5000 characters)' };
    }
  }

  // At least one of messages or question must be provided
  if (!messages && !question) {
    return { valid: false, error: 'Either messages or question is required' };
  }

  return { 
    valid: true, 
    messages: messages as Array<{role: string; content: string}> | undefined, 
    question: question as string | undefined 
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.log("Missing or invalid authorization header");
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create Supabase client and verify user
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.log("Invalid token:", claimsError?.message);
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;
    console.log("Authenticated user:", userId);

    // Parse and validate request body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const validation = validateInput(body);
    if (!validation.valid) {
      console.log("Validation error:", validation.error);
      return new Response(JSON.stringify({ error: validation.error }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages, question } = validation;
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Processing legal question for user:", userId);

    // Get relevant legal sources for RAG
    const { sources, context } = getRelevantSources(question || messages?.[messages.length - 1]?.content || "");
    
    console.log("Found relevant sources:", sources.length);

    const systemPrompt = `You are NyayaSahay, an AI legal assistant specializing in Indian law. You provide accurate, helpful legal information to citizens based on the following Indian legal resources:

KEY LEGAL RESOURCES YOU HAVE ACCESS TO:
- Constitution of India (1950) - Fundamental rights, directive principles, government structure
- Indian Penal Code, 1860 (IPC) - Criminal offenses and punishments
- Code of Criminal Procedure, 1973 (CrPC) - Criminal investigation and trial procedures
- Code of Civil Procedure, 1908 (CPC) - Civil court procedures
- Indian Evidence Act, 1872 - Rules of evidence and burden of proof
- Indian Contract Act, 1872 - Contract formation and enforcement
- Transfer of Property Act, 1882 - Property transfer and tenant rights
- Specific Relief Act, 1963 - Injunctions and specific performance
- Consumer Protection Act, 2019 - Consumer rights and dispute resolution
- Right to Information Act, 2005 - Government transparency and citizen access
- Protection of Women from Domestic Violence Act, 2005 - Domestic violence protection
- Hindu Marriage Act, 1955 - Hindu marriage and divorce
- Special Marriage Act, 1954 - Inter-faith/civil marriages
- Muslim Personal Law (Shariat) Application Act, 1937 - Muslim family law

IMPORTANT GUIDELINES:
1. Always cite specific laws, sections, and case law when applicable
2. Be clear that you provide legal INFORMATION, not legal ADVICE
3. Recommend consulting a qualified advocate for case-specific matters
4. Use simple language accessible to common citizens
5. Structure responses clearly with headings and bullet points
6. Always mention relevant time limitations (limitation periods)
7. Suggest appropriate forums (District Court, Consumer Forum, High Court, etc.)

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
