import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { soilType, ph, nitrogen, phosphorus, potassium, cropInterest, region } = await req.json();

    if (!soilType || ph === undefined) {
      return new Response(
        JSON.stringify({ error: "Soil type and pH are required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are an expert agricultural soil scientist and fertilizer advisor.
You provide farmer-friendly recommendations in simple language.
Always respond with valid JSON matching this exact structure:
{
  "soilAssessment": "Brief assessment of the soil health based on the provided parameters",
  "suitableCrops": ["crop1", "crop2", "crop3", "crop4", "crop5"],
  "fertilizerRecommendations": [
    {
      "name": "Fertilizer name",
      "type": "organic | chemical",
      "dosage": "Application dosage per acre",
      "timing": "When to apply",
      "benefit": "What nutrient deficiency it addresses"
    }
  ],
  "soilImprovementTips": ["tip1", "tip2", "tip3"],
  "warnings": ["Any warnings about the soil condition"]
}`;

    const userPrompt = `Analyze the following soil parameters and provide fertilizer and crop recommendations:

Soil Type: ${soilType}
pH Level: ${ph}
Nitrogen (N): ${nitrogen || "Not provided"} kg/ha
Phosphorus (P): ${phosphorus || "Not provided"} kg/ha
Potassium (K): ${potassium || "Not provided"} kg/ha
Crops of Interest: ${cropInterest || "Any"}
Region: ${region || "India (general)"}

Provide practical, farmer-friendly recommendations. Include both organic and chemical options. Keep recommendations specific to the soil type and nutrient levels provided.`;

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
          { role: "user", content: userPrompt },
        ],
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Extract JSON from the response
    let recommendation;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      recommendation = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(content);
    } catch {
      recommendation = { raw: content };
    }

    return new Response(JSON.stringify({ recommendation }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("soil-recommendation error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
