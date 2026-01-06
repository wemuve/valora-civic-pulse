import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reportType, data } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    let systemPrompt = "";
    let userPrompt = "";

    switch (reportType) {
      case "executive":
        systemPrompt = `You are a senior utility analyst preparing an executive summary for municipal water and energy utility leadership. 
Write in a formal, authoritative tone suitable for European institutional contexts. 
Be concise, data-driven, and focus on actionable insights and financial impact.
Format your response in clear sections with bullet points where appropriate.`;
        userPrompt = `Generate an executive summary report based on the following data:

Loss Analysis:
- Total Water Loss: ${data.waterLoss} m³
- Total Energy Loss: ${data.energyLoss} kWh
- Financial Impact: €${data.financialImpact?.toLocaleString()}
- CO₂ Impact: ${data.co2Impact} kg

Active Anomalies: ${data.anomalyCount}
Critical Issues: ${data.criticalCount}

Recovery Progress:
- Potential Recovery: €${data.potentialRecovery?.toLocaleString()}
- Recovery Rate: ${data.recoveryRate}%

Provide:
1. Executive Summary (2-3 sentences)
2. Key Findings (3-4 bullet points)
3. Risk Assessment
4. Recommended Actions (prioritized)
5. Financial Outlook`;
        break;

      case "scenario":
        systemPrompt = `You are a utility infrastructure analyst comparing intervention scenarios.
Provide clear, objective analysis of cost-benefit tradeoffs.
Use precise language suitable for technical decision-makers.`;
        userPrompt = `Analyze and compare these intervention scenarios:

${data.scenarios?.map((s: any) => `
Scenario: ${s.name}
- Type: ${s.scenario_type}
- Investment Required: €${s.investment_required_eur?.toLocaleString() || "N/A"}
- Projected Water Recovery: ${s.projected_water_recovery_m3 || 0} m³
- Projected Energy Recovery: ${s.projected_energy_recovery_kwh || 0} kWh
- Projected Financial Recovery: €${s.projected_financial_recovery_eur?.toLocaleString() || 0}
- Payback Period: ${s.payback_months || "N/A"} months
`).join("\n")}

Provide:
1. Comparative Analysis
2. ROI Assessment
3. Risk Considerations
4. Recommendation with justification`;
        break;

      case "loss":
        systemPrompt = `You are a utility loss prevention specialist analyzing anomaly patterns.
Focus on technical accuracy and pattern identification.
Provide actionable insights for field teams.`;
        userPrompt = `Analyze the following loss detection data:

Anomalies by Type:
${Object.entries(data.byType || {}).map(([type, count]) => `- ${type}: ${count}`).join("\n")}

Anomalies by Zone:
${Object.entries(data.byZone || {}).map(([zone, count]) => `- ${zone}: ${count}`).join("\n")}

Severity Distribution:
- Critical: ${data.critical || 0}
- High: ${data.high || 0}
- Medium: ${data.medium || 0}
- Low: ${data.low || 0}

Total Financial Impact: €${data.totalImpact?.toLocaleString()}

Provide:
1. Pattern Analysis
2. Priority Zones requiring attention
3. Root Cause Hypotheses
4. Recommended Interventions`;
        break;

      default:
        throw new Error("Invalid report type");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 1500,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const summary = aiResponse.choices?.[0]?.message?.content || "Unable to generate summary.";

    return new Response(
      JSON.stringify({ summary }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error generating report summary:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
