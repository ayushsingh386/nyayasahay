import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  // Authentication check - require either valid user JWT, service role key, or anon key (for cron)
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    console.error("Missing or invalid authorization header");
    return new Response(
      JSON.stringify({ error: "Unauthorized - Missing authorization" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const token = authHeader.replace("Bearer ", "");
  
  // Check if it's the service role key (for internal edge function calls) or anon key (for cron job)
  const isServiceRole = token === supabaseServiceKey;
  const isAnonKey = token === supabaseAnonKey;
  
  if (!isServiceRole && !isAnonKey) {
    // Validate user JWT - but this endpoint is typically only for internal/cron use
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    
    const { data: claims, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    
    if (claimsError || !claims?.claims?.sub) {
      console.error("Invalid JWT token:", claimsError);
      return new Response(
        JSON.stringify({ error: "Unauthorized - Invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    console.log("Authenticated user:", claims.claims.sub);
  } else if (isServiceRole) {
    console.log("Authenticated via service role key");
  } else if (isAnonKey) {
    console.log("Authenticated via anon key (cron job)");
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const appUrl = Deno.env.get("APP_URL") || "https://nyayasahay.lovable.app";

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current time and 24-25 hours from now
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Format dates for PostgreSQL
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    console.log(`Checking for hearings on ${tomorrowStr}`);

    // Get cases with hearings in the next 24-25 hours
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

    if (!cases || cases.length === 0) {
      console.log("No hearings scheduled for tomorrow");
      return new Response(
        JSON.stringify({ message: "No hearings scheduled for tomorrow", count: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${cases.length} cases with hearings tomorrow`);

    const results = [];

    for (const caseData of cases) {
      try {
        // Create in-app notification
        const { error: notifError } = await supabase
          .from("notifications")
          .insert({
            user_id: caseData.user_id,
            type: "hearing_reminder",
            title: "⚠️ Hearing Tomorrow",
            message: `Your hearing for "${caseData.title}" (Case #${caseData.case_number}) is scheduled for tomorrow${caseData.court_name ? ` at ${caseData.court_name}` : ""}.`,
            link: "/cases",
          });

        if (notifError) {
          console.error("Failed to create notification:", notifError);
        }

        // Send email notification if Resend is configured
        if (resendApiKey) {
          // Get user profile with email and SMS settings
          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("email, display_name, phone_number, sms_notifications_enabled")
            .eq("user_id", caseData.user_id)
            .single();

          if (profileError || !profile?.email) {
            console.error("Failed to get user profile:", profileError);
            continue;
          }

          // Send SMS if enabled - use service role key for internal call
          if (profile.sms_notifications_enabled && profile.phone_number) {
            try {
              await supabase.functions.invoke('send-sms-notification', {
                body: {
                  type: 'hearing_reminder',
                  userId: caseData.user_id,
                  message: `Your hearing for "${caseData.title}" (Case #${caseData.case_number}) is tomorrow${caseData.court_name ? ` at ${caseData.court_name}` : ""}. Please prepare all documents.`,
                },
              });
              console.log(`SMS sent for case ${caseData.case_number}`);
            } catch (smsError) {
              console.error(`Failed to send SMS for case ${caseData.case_number}:`, smsError);
            }
          }

          const hearingDate = new Date(caseData.next_hearing_date).toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });

          const emailHtml = `
            <!DOCTYPE html>
            <html>
            <head>
              <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: #d4af37; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .reminder-box { background: white; padding: 20px; border-left: 4px solid #e74c3c; margin: 20px 0; border-radius: 4px; }
                .details { background: #fff; padding: 15px; border-radius: 8px; margin: 15px 0; }
                .details-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
                .details-row:last-child { border-bottom: none; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                .btn { display: inline-block; background: #d4af37; color: #1a1a2e; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; }
                .urgent { color: #e74c3c; font-weight: bold; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>⚖️ NyayaSahay</h1>
                  <p class="urgent">⚠️ Hearing Reminder</p>
                </div>
                <div class="content">
                  <p>Hello ${profile.display_name || 'there'},</p>
                  <div class="reminder-box">
                    <h3 style="margin-top: 0; color: #e74c3c;">📅 Your court hearing is tomorrow!</h3>
                    <p>Please ensure you have all necessary documents and arrive on time.</p>
                  </div>
                  <div class="details">
                    <div class="details-row">
                      <strong>Case:</strong>
                      <span>${caseData.title}</span>
                    </div>
                    <div class="details-row">
                      <strong>Case Number:</strong>
                      <span>${caseData.case_number}</span>
                    </div>
                    <div class="details-row">
                      <strong>Hearing Date:</strong>
                      <span>${hearingDate}</span>
                    </div>
                    ${caseData.court_name ? `
                    <div class="details-row">
                      <strong>Court:</strong>
                      <span>${caseData.court_name}</span>
                    </div>
                    ` : ''}
                  </div>
                  <p><strong>Reminder Checklist:</strong></p>
                  <ul>
                    <li>Gather all case-related documents</li>
                    <li>Confirm meeting time with your lawyer</li>
                    <li>Plan your travel to arrive 30 minutes early</li>
                    <li>Dress appropriately for court</li>
                  </ul>
                  <p style="text-align: center; margin-top: 30px;">
                    <a href="${appUrl}/cases" class="btn">View Case Details</a>
                  </p>
                </div>
                <div class="footer">
                  <p>© 2024 NyayaSahay - Your Legal AI Assistant</p>
                  <p>This is an automated reminder. Please do not reply to this email.</p>
                </div>
              </div>
            </body>
            </html>
          `;

          const emailResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${resendApiKey}`,
            },
            body: JSON.stringify({
              from: "NyayaSahay <onboarding@resend.dev>",
              to: [profile.email],
              subject: `⚠️ Hearing Reminder: ${caseData.title} - Tomorrow`,
              html: emailHtml,
            }),
          });

          const emailResult = await emailResponse.json();
          console.log(`Email sent for case ${caseData.case_number}:`, emailResult);
          
          results.push({
            caseId: caseData.id,
            caseNumber: caseData.case_number,
            email: profile.email,
            emailSent: emailResponse.ok,
            notificationCreated: !notifError,
          });
        } else {
          results.push({
            caseId: caseData.id,
            caseNumber: caseData.case_number,
            emailSent: false,
            emailSkipped: "RESEND_API_KEY not configured",
            notificationCreated: !notifError,
          });
        }
      } catch (caseError) {
        console.error(`Error processing case ${caseData.id}:`, caseError);
        results.push({
          caseId: caseData.id,
          error: String(caseError),
        });
      }
    }

    console.log("Hearing reminders processed:", results);

    return new Response(
      JSON.stringify({ 
        message: "Hearing reminders processed", 
        count: cases.length,
        results 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in hearing-reminders function:", error);
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
