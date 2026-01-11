import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReportEmailRequest {
  reportType: string;
  recipients: string[];
  includeCharts: boolean;
  reportData?: any;
  aiSummary?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY not configured. Please add your Resend API key.");
    }
    const { reportType, recipients, includeCharts, reportData, aiSummary }: ReportEmailRequest = await req.json();

    if (!recipients || recipients.length === 0) {
      throw new Error("No recipients specified");
    }

    const reportTitles: Record<string, string> = {
      executive: "Executive Summary Report",
      loss: "Loss Detection Analysis",
      scenario: "Scenario Comparison Report",
      esg: "ESG & Sustainability Compliance Report",
    };

    const reportTitle = reportTitles[reportType] || "VALORA Report";
    const currentDate = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    // Generate HTML email content
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${reportTitle}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #1a365d;
      background-color: #f7f7f5;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%);
      color: #ffffff;
      padding: 32px 24px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }
    .header p {
      margin: 8px 0 0;
      opacity: 0.9;
      font-size: 14px;
    }
    .content {
      padding: 32px 24px;
    }
    .report-title {
      font-size: 20px;
      font-weight: 600;
      color: #1a365d;
      margin: 0 0 8px;
    }
    .report-date {
      color: #718096;
      font-size: 14px;
      margin-bottom: 24px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }
    .metric-card {
      background-color: #f7f7f5;
      border-radius: 8px;
      padding: 16px;
      text-align: center;
    }
    .metric-value {
      font-size: 24px;
      font-weight: 700;
      color: #1a365d;
    }
    .metric-label {
      font-size: 12px;
      color: #718096;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 4px;
    }
    .summary-section {
      background-color: #f0fdf4;
      border-left: 4px solid #6b9080;
      padding: 16px;
      border-radius: 0 8px 8px 0;
      margin-bottom: 24px;
    }
    .summary-title {
      font-size: 14px;
      font-weight: 600;
      color: #1a365d;
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .summary-content {
      font-size: 14px;
      color: #4a5568;
      white-space: pre-wrap;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #6b9080 0%, #5a7d6f 100%);
      color: #ffffff;
      text-decoration: none;
      padding: 12px 24px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 14px;
    }
    .footer {
      background-color: #f7f7f5;
      padding: 24px;
      text-align: center;
      font-size: 12px;
      color: #718096;
    }
    .footer a {
      color: #1a365d;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>VALORA</h1>
      <p>Value-Optimized Loss Analysis & Recovery Architecture</p>
    </div>
    
    <div class="content">
      <h2 class="report-title">${reportTitle}</h2>
      <p class="report-date">Generated: ${currentDate}</p>
      
      ${reportData ? `
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-value">€${(reportData.financialImpact || 0).toLocaleString()}</div>
          <div class="metric-label">Financial Impact</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${(reportData.waterLoss || 0).toLocaleString()} m³</div>
          <div class="metric-label">Water Loss</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${(reportData.energyLoss || 0).toLocaleString()} kWh</div>
          <div class="metric-label">Energy Loss</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${reportData.anomalyCount || 0}</div>
          <div class="metric-label">Active Anomalies</div>
        </div>
      </div>
      ` : ''}
      
      ${aiSummary ? `
      <div class="summary-section">
        <p class="summary-title">
          ✨ AI-Generated Analysis
        </p>
        <div class="summary-content">${aiSummary.substring(0, 500)}${aiSummary.length > 500 ? '...' : ''}</div>
      </div>
      ` : ''}
      
      <p style="margin-bottom: 24px; color: #4a5568; font-size: 14px;">
        This is your scheduled ${reportType === 'executive' ? 'executive summary' : reportType} report from VALORA. 
        The full report with detailed analysis and ${includeCharts ? 'interactive charts' : 'data tables'} is available in the dashboard.
      </p>
      
      <a href="#" class="cta-button">View Full Report in Dashboard</a>
    </div>
    
    <div class="footer">
      <p>
        This report was automatically generated by VALORA.<br>
        <a href="#">Manage notification preferences</a> | <a href="#">Unsubscribe</a>
      </p>
      <p style="margin-top: 16px;">
        © ${new Date().getFullYear()} VALORA • Municipal Utility Intelligence Platform
      </p>
    </div>
  </div>
</body>
</html>
    `;

    // Send email to all recipients using Resend API directly
    const emailPromises = recipients.map((recipient) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "VALORA Reports <onboarding@resend.dev>",
          to: [recipient],
          subject: `${reportTitle} - ${currentDate}`,
          html: emailHtml,
        }),
      }).then(res => {
        if (!res.ok) throw new Error(`Failed to send to ${recipient}`);
        return res.json();
      })
    );

    const results = await Promise.allSettled(emailPromises);
    
    const successful = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    console.log(`Emails sent: ${successful} successful, ${failed} failed`);

    if (successful === 0) {
      throw new Error("Failed to send emails to any recipients");
    }

    return new Response(
      JSON.stringify({
        success: true,
        sent: successful,
        failed,
        message: `Report sent to ${successful} recipient(s)`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error sending scheduled report:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
