import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface CaseUpdateNotification {
  type: "case_update";
  userId: string;
  caseTitle: string;
  updateTitle: string;
  updateDescription?: string;
}

interface HearingReminderNotification {
  type: "hearing_reminder";
  userId: string;
  caseTitle: string;
  caseNumber: string;
  hearingDate: string;
  courtName?: string;
}

interface NewsNotification {
  type: "news";
  category: string;
  title: string;
  summary: string;
}

type NotificationRequest = CaseUpdateNotification | HearingReminderNotification | NewsNotification;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  // Authentication check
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
        JSON.stringify({ error: "Unauthorized - Invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    console.log("Authenticated user:", user.id);
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    return new Response(
      JSON.stringify({ error: "Email service not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const notification: NotificationRequest = await req.json();
    const appUrl = "https://nyayasahay.lovable.app";

    if (notification.type === "case_update") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, display_name, email_notifications_enabled")
        .eq("user_id", notification.userId)
        .single();

      if (!profile?.email) {
        return new Response(
          JSON.stringify({ error: "User email not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (profile.email_notifications_enabled === false) {
        return new Response(
          JSON.stringify({ message: "Email notifications disabled", skipped: true }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #ffffff; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: #d4af37; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .update-box { background: white; padding: 20px; border-left: 4px solid #d4af37; margin: 20px 0; border-radius: 4px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .btn { display: inline-block; background: #d4af37; color: #1a1a2e; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚖️ NyayaSahay</h1>
              <p>Case Update Notification</p>
            </div>
            <div class="content">
              <p>Hello ${profile.display_name || 'there'},</p>
              <p>There's a new update on your case:</p>
              <div class="update-box">
                <h3 style="margin-top: 0; color: #1a1a2e;">${notification.caseTitle}</h3>
                <p><strong>Update:</strong> ${notification.updateTitle}</p>
                ${notification.updateDescription ? `<p>${notification.updateDescription}</p>` : ''}
              </div>
              <p style="text-align: center; margin-top: 30px;">
                <a href="${appUrl}/cases" class="btn">View Case Details</a>
              </p>
            </div>
            <div class="footer">
              <p>© 2025 NyayaSahay - Your Legal AI Assistant</p>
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
          subject: `Case Update: ${notification.caseTitle}`,
          html: emailHtml,
        }),
      });

      const emailResult = await emailResponse.json();
      console.log("Case update email sent:", emailResult);

      // Also send SMS if enabled
      try {
        await supabase.functions.invoke('send-sms-notification', {
          body: {
            type: 'case_update',
            userId: notification.userId,
            message: `Case "${notification.caseTitle}" updated: ${notification.updateTitle}`,
          },
        });
      } catch (smsErr) {
        console.error("SMS send failed (non-blocking):", smsErr);
      }

      return new Response(JSON.stringify(emailResult), {
        status: emailResponse.ok ? 200 : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    } else if (notification.type === "hearing_reminder") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, display_name, email_notifications_enabled")
        .eq("user_id", notification.userId)
        .single();

      if (!profile?.email || profile.email_notifications_enabled === false) {
        return new Response(
          JSON.stringify({ message: "Skipped", skipped: true }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const hearingDate = new Date(notification.hearingDate).toLocaleDateString('en-IN', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      });

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #ffffff; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: #d4af37; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .reminder-box { background: white; padding: 20px; border-left: 4px solid #e74c3c; margin: 20px 0; border-radius: 4px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .btn { display: inline-block; background: #d4af37; color: #1a1a2e; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚖️ NyayaSahay</h1>
              <p style="color: #e74c3c; font-weight: bold;">⚠️ Hearing Reminder</p>
            </div>
            <div class="content">
              <p>Hello ${profile.display_name || 'there'},</p>
              <div class="reminder-box">
                <h3 style="margin-top: 0; color: #e74c3c;">📅 Your court hearing is tomorrow!</h3>
                <p><strong>Case:</strong> ${notification.caseTitle}</p>
                <p><strong>Case #:</strong> ${notification.caseNumber}</p>
                <p><strong>Date:</strong> ${hearingDate}</p>
                ${notification.courtName ? `<p><strong>Court:</strong> ${notification.courtName}</p>` : ''}
              </div>
              <p style="text-align: center; margin-top: 30px;">
                <a href="${appUrl}/cases" class="btn">View Case Details</a>
              </p>
            </div>
            <div class="footer">
              <p>© 2025 NyayaSahay - Your Legal AI Assistant</p>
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
          subject: `⚠️ Hearing Tomorrow: ${notification.caseTitle}`,
          html: emailHtml,
        }),
      });

      const emailResult = await emailResponse.json();
      return new Response(JSON.stringify(emailResult), {
        status: emailResponse.ok ? 200 : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    } else if (notification.type === "news") {
      const { data: subscriptions } = await supabase
        .from("news_subscriptions")
        .select("user_id")
        .eq("is_active", true)
        .contains("categories", [notification.category]);

      if (!subscriptions?.length) {
        return new Response(
          JSON.stringify({ message: "No subscribers" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const userIds = subscriptions.map(s => s.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("email, display_name, email_notifications_enabled")
        .in("user_id", userIds);

      const emails = (profiles || [])
        .filter(p => p.email && p.email_notifications_enabled !== false)
        .map(p => p.email!);

      if (!emails.length) {
        return new Response(
          JSON.stringify({ message: "No valid emails" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const newsHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #ffffff; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: #d4af37; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .news-box { background: white; padding: 20px; border-left: 4px solid #d4af37; margin: 20px 0; border-radius: 4px; }
            .category { display: inline-block; background: #d4af37; color: #1a1a2e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .btn { display: inline-block; background: #d4af37; color: #1a1a2e; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📰 NyayaSahay Legal News</h1>
            </div>
            <div class="content">
              <span class="category">${notification.category.replace('_', ' ')}</span>
              <div class="news-box">
                <h2 style="margin-top: 10px; color: #1a1a2e;">${notification.title}</h2>
                <p>${notification.summary}</p>
              </div>
              <p style="text-align: center; margin-top: 30px;">
                <a href="${appUrl}/news" class="btn">Read More News</a>
              </p>
            </div>
            <div class="footer">
              <p>© 2025 NyayaSahay - Your Legal AI Assistant</p>
              <p><a href="${appUrl}/news">Manage subscriptions</a></p>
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
          to: emails,
          subject: `Legal News: ${notification.title}`,
          html: newsHtml,
        }),
      });

      const emailResult = await emailResponse.json();
      return new Response(JSON.stringify(emailResult), {
        status: emailResponse.ok ? 200 : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ error: "Invalid notification type" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
