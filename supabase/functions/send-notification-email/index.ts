import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface CaseUpdateNotification {
  type: "case_update";
  userId: string;
  caseTitle: string;
  updateTitle: string;
  updateDescription?: string;
}

interface NewsNotification {
  type: "news";
  category: string;
  title: string;
  summary: string;
}

type NotificationRequest = CaseUpdateNotification | NewsNotification;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  // Authentication check - require either valid user JWT or service role key
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    console.error("Missing or invalid authorization header");
    return new Response(
      JSON.stringify({ error: "Unauthorized - Missing authorization" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const token = authHeader.replace("Bearer ", "");
  
  // Check if it's the service role key (for internal edge function calls)
  const isServiceRole = token === supabaseServiceKey;
  
  if (!isServiceRole) {
    // Validate user JWT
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
  } else {
    console.log("Authenticated via service role key");
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    console.error("RESEND_API_KEY not configured");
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
      // Get user profile with email
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("email, display_name")
        .eq("user_id", notification.userId)
        .single();

      if (profileError || !profile?.email) {
        console.error("Failed to get user profile:", profileError);
        return new Response(
          JSON.stringify({ error: "User email not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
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
              <p>© 2024 NyayaSahay - Your Legal AI Assistant</p>
              <p>This is an automated notification. Please do not reply to this email.</p>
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
      
      return new Response(JSON.stringify(emailResult), {
        status: emailResponse.ok ? 200 : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    } else if (notification.type === "news") {
      // Get all subscribed users for this category
      const { data: subscriptions, error: subError } = await supabase
        .from("news_subscriptions")
        .select("user_id")
        .eq("is_active", true)
        .contains("categories", [notification.category]);

      if (subError) {
        console.error("Failed to get subscriptions:", subError);
        return new Response(
          JSON.stringify({ error: "Failed to get subscriptions" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (!subscriptions || subscriptions.length === 0) {
        return new Response(
          JSON.stringify({ message: "No subscribers for this category" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Get user emails
      const userIds = subscriptions.map(s => s.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("email, display_name")
        .in("user_id", userIds);

      if (profilesError || !profiles) {
        console.error("Failed to get profiles:", profilesError);
        return new Response(
          JSON.stringify({ error: "Failed to get user emails" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const emails = profiles.filter(p => p.email).map(p => p.email!);
      
      if (emails.length === 0) {
        return new Response(
          JSON.stringify({ message: "No valid emails found" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const newsHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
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
              <p>Stay Updated with Indian Legal Developments</p>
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
              <p>© 2024 NyayaSahay - Your Legal AI Assistant</p>
              <p>You received this because you subscribed to legal news updates.</p>
              <p><a href="${appUrl}/news">Manage your subscriptions</a></p>
            </div>
          </div>
        </body>
        </html>
      `;

      // Send batch email (Resend supports batch to multiple recipients)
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
      console.log("News notification emails sent:", emailResult);
      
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
    console.error("Error in send-notification-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
