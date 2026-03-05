import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const token = authHeader.replace("Bearer ", "");
  const isServiceRole = token === supabaseServiceKey;
  const isAnonKey = token === supabaseAnonKey;

  if (!isServiceRole && !isAnonKey) {
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error } = await supabaseAuth.auth.getUser();
    if (error || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    console.log(`Checking hearings on ${tomorrowStr}`);

    const { data: cases, error: casesError } = await supabase
      .from("cases")
      .select("id, title, case_number, next_hearing_date, court_name, user_id")
      .eq("next_hearing_date", tomorrowStr)
      .in("status", ["pending", "in_progress", "hearing_scheduled"]);

    if (casesError) {
      console.error("Error fetching cases:", casesError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch cases" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!cases?.length) {
      return new Response(
        JSON.stringify({ message: "No hearings tomorrow", count: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${cases.length} cases with hearings tomorrow`);
    const results = [];

    for (const caseData of cases) {
      try {
        // 1. Create in-app notification
        await supabase.from("notifications").insert({
          user_id: caseData.user_id,
          type: "hearing_reminder",
          title: "⚠️ Hearing Tomorrow",
          message: `Your hearing for "${caseData.title}" (Case #${caseData.case_number}) is tomorrow${caseData.court_name ? ` at ${caseData.court_name}` : ""}.`,
          link: "/cases",
        });

        // 2. Send email notification
        try {
          await supabase.functions.invoke('send-notification-email', {
            body: {
              type: 'hearing_reminder',
              userId: caseData.user_id,
              caseTitle: caseData.title,
              caseNumber: caseData.case_number,
              hearingDate: caseData.next_hearing_date,
              courtName: caseData.court_name,
            },
          });
          console.log(`Email sent for case ${caseData.case_number}`);
        } catch (emailErr) {
          console.error(`Email failed for case ${caseData.case_number}:`, emailErr);
        }

        // 3. Send SMS notification
        try {
          await supabase.functions.invoke('send-sms-notification', {
            body: {
              type: 'hearing_reminder',
              userId: caseData.user_id,
              message: `Your hearing for "${caseData.title}" (Case #${caseData.case_number}) is tomorrow${caseData.court_name ? ` at ${caseData.court_name}` : ""}. Please prepare all documents.`,
            },
          });
          console.log(`SMS sent for case ${caseData.case_number}`);
        } catch (smsErr) {
          console.error(`SMS failed for case ${caseData.case_number}:`, smsErr);
        }

        results.push({ caseId: caseData.id, caseNumber: caseData.case_number, success: true });
      } catch (caseError) {
        console.error(`Error processing case ${caseData.id}:`, caseError);
        results.push({ caseId: caseData.id, error: String(caseError) });
      }
    }

    return new Response(
      JSON.stringify({ message: "Hearing reminders processed", count: cases.length, results }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
