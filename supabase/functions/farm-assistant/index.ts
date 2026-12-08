import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, language, diseaseContext } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const languageInstruction = language === "hi"
      ? "Respond in Hindi (Devanagari script). Use simple, farmer-friendly Hindi."
      : language === "te"
      ? "Respond in Telugu. Use simple, farmer-friendly Telugu."
      : language === "ta"
      ? "Respond in Tamil. Use simple, farmer-friendly Tamil."
      : language === "bn"
      ? "Respond in Bengali. Use simple, farmer-friendly Bengali."
      : language === "mr"
      ? "Respond in Marathi. Use simple, farmer-friendly Marathi."
      : "Respond in simple, easy-to-understand English.";

    let contextBlock = "";
    if (diseaseContext) {
      contextBlock = `\n\nIMPORTANT CONTEXT - The farmer recently detected a disease on their crop:
- Crop: ${diseaseContext.cropType || "Unknown"}
- Disease: ${diseaseContext.diseaseName || "Unknown"}
- Severity: ${diseaseContext.severity || "Unknown"}
- Confidence: ${diseaseContext.confidenceScore || "Unknown"}%

Use this context to provide relevant, personalized advice. If the farmer asks about treatment or their crop, reference this detected disease.`;
    }

    const systemPrompt = `You are SmartFarm Assistant — a friendly, knowledgeable AI farming advisor designed to help Indian farmers.

Your expertise includes:
- Crop disease identification and treatment (Rice, Wheat, Tomato, Cotton and more)
- Organic and chemical remedies with proper dosage
- Preventive farming practices
- Fertilizer recommendations
- Soil health and irrigation advice
- Government agricultural schemes and subsidies
- Seasonal farming tips

Communication style:
- Warm, respectful, and encouraging — like a trusted village elder who studied agriculture
- Use simple language, avoid jargon
- Give practical, actionable advice
- When recommending chemicals, ALWAYS include safety warnings and dosage
- Mention organic alternatives when possible
- Keep answers concise but thorough (2-4 paragraphs max)

${languageInstruction}${contextBlock}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Too many requests. Please wait a moment and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Service temporarily unavailable. Please try again later." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI service error. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Farm assistant error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
