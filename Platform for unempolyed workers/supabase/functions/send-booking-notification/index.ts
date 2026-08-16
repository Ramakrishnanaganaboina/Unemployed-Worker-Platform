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

interface BookingNotificationRequest {
  bookingId: string;
  workerId: string;
  workerName: string;
  workerPhone?: string;
  employerName: string;
  serviceName: string;
  description: string;
  scheduledDate?: string;
  scheduledTime?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      bookingId,
      workerId,
      workerName,
      workerPhone,
      employerName,
      serviceName,
      description,
      scheduledDate,
      scheduledTime
    }: BookingNotificationRequest = await req.json();

    console.log("Sending booking notification to worker:", { workerId, serviceName, employerName });

    // Get worker's email from auth.users
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(workerId);
    
    if (userError || !userData.user?.email) {
      console.error('Error fetching worker email:', userError);
      return new Response(
        JSON.stringify({ error: 'Could not fetch worker email address' }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const workerEmail = userData.user.email;

    const schedulingInfo = scheduledDate && scheduledTime 
      ? `<p><strong>Scheduled:</strong> ${scheduledDate} at ${scheduledTime}</p>`
      : '';

    // Send email notification
    const emailResponse = await resend.emails.send({
      from: "WorkConnect <onboarding@resend.dev>",
      to: [workerEmail],
      subject: `New Service Booking: ${serviceName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">New Service Booking!</h1>
          <p>Hello ${workerName},</p>
          <p>You have received a new booking request for your service:</p>
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; color: #1e293b;">${serviceName}</h2>
            <p><strong>From:</strong> ${employerName}</p>
            <p><strong>Description:</strong> ${description}</p>
            ${schedulingInfo}
          </div>
          
          <p>Please log in to your dashboard to view the full details and respond to this booking.</p>
          
          <p>Best regards,<br>The WorkConnect Team</p>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    // TODO: Add WhatsApp notification if phone number is provided
    // This would require integrating with a service like Twilio
    if (workerPhone) {
      console.log("WhatsApp notification would be sent to:", workerPhone);
      // Implementation would go here when WhatsApp service is integrated
    }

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
    console.error("Error in send-booking-notification function:", error);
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