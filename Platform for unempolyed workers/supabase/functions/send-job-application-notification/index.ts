import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.55.0';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface JobApplicationNotificationRequest {
  applicationId: string;
  employerId: string;
  employerName: string;
  workerName: string;
  jobTitle: string;
  applicationMessage?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      applicationId,
      employerId,
      employerName,
      workerName,
      jobTitle,
      applicationMessage
    }: JobApplicationNotificationRequest = await req.json();

    console.log("Sending job application notification to employer:", { employerId, jobTitle, workerName });

    // Get employer's email from auth.users
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(employerId);
    
    if (userError || !userData.user?.email) {
      console.error('Error fetching employer email:', userError);
      return new Response(
        JSON.stringify({ error: 'Could not fetch employer email address' }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const employerEmail = userData.user.email;

    const messageSection = applicationMessage 
      ? `<p><strong>Application Message:</strong></p><div style="background: #f1f5f9; padding: 15px; border-radius: 6px; border-left: 4px solid #2563eb;">${applicationMessage}</div>`
      : '';

    // Send email notification
    const emailResponse = await resend.emails.send({
      from: "WorkConnect <onboarding@resend.dev>",
      to: [employerEmail],
      subject: `New Job Application: ${jobTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">New Job Application!</h1>
          <p>Hello ${employerName},</p>
          <p>You have received a new application for your job posting:</p>
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; color: #1e293b;">${jobTitle}</h2>
            <p><strong>Applicant:</strong> ${workerName}</p>
            ${messageSection}
          </div>
          
          <p>Please log in to your dashboard to view the full application details and respond to the applicant.</p>
          
          <p>Best regards,<br>The WorkConnect Team</p>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      emailId: emailResponse.data?.id,
      message: "Notification sent successfully" 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("Error in send-job-application-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);