import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate JWT in-code (required for Lovable Cloud)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data, error: authError } = await supabase.auth.getUser(token);
    if (authError || !data?.user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { imageUrl, cropType } = await req.json();
    
    if (!imageUrl) {
      return new Response(
        JSON.stringify({ error: "Image URL is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an agricultural AI expert specializing in crop disease detection.
You analyze crop images carefully and identify diseases affecting plants.

Your approach:
1. Identify the crop type (e.g., Rice, Wheat, Tomato, Cotton, etc.)
2. Detect the disease name accurately
3. Provide a confidence score (0-100%)
4. Classify severity level (Low / Medium / High)
5. Provide detailed remedy suggestions that are farmer-friendly and easy to understand
6. Avoid technical jargon — explain in simple language
7. If the plant appears healthy, clearly state "No Disease Detected"

Common diseases to look for:
- Rice: Blast, Brown Spot, Sheath Blight, Bacterial Leaf Blight
- Wheat: Rust (Stem/Leaf/Stripe), Powdery Mildew, Septoria, Karnal Bunt
- Tomato: Early Blight, Late Blight, Septoria Leaf Spot, Bacterial Spot, Mosaic Virus
- Cotton: Leaf Curl Virus, Bacterial Blight, Fusarium Wilt, Verticillium Wilt

If the image does not show a crop or is unclear, indicate that you cannot analyze it.`;

    const userPrompt = `Analyze this ${cropType || 'crop'} image for diseases. The image URL is: ${imageUrl}

Provide your analysis in the following exact JSON format:
{
  "isHealthy": boolean,
  "diseaseName": "string (disease name or 'No Disease Detected')",
  "confidenceScore": number (0-100),
  "severity": "Low" | "Medium" | "High" | "None",
  "symptoms": "string (brief description of observed symptoms in simple language)",
  "recommendations": "string (brief farmer-friendly treatment recommendations)",
  "diseaseDescription": "string (what this disease is and how it harms the crop, in simple words)",
  "causes": "string (what causes this disease - weather, soil, pests, etc. explained simply)",
  "preventiveMeasures": ["string (each preventive measure as a simple, actionable tip)"],
  "treatments": {
    "organic": [
      {
        "name": "string (remedy name)",
        "details": "string (how to prepare and apply, step by step)",
        "dosage": "string (recommended amount)",
        "applicationMethod": "string (spray, mix in soil, etc.)"
      }
    ],
    "chemical": [
      {
        "name": "string (product/chemical name)",
        "details": "string (how it works, in simple terms)",
        "dosage": "string (safe dosage per acre/liter)",
        "applicationMethod": "string (method of application)",
        "safetyWarning": "string (safety tips and how long to wait before harvesting)"
      }
    ],
    "governmentRecommended": [
      {
        "name": "string (official recommendation)",
        "details": "string (what to do)",
        "source": "string (recommending authority)"
      }
    ]
  },
  "safetyNotes": ["string (general safety tips in simple language)"]
}`;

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
          { 
            role: "user", 
            content: [
              { type: "text", text: userPrompt },
              { type: "image_url", image_url: { url: imageUrl } }
            ]
          }
        ],
        temperature: 0.3,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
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
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI");
    }

    // Parse the JSON from the response
    let analysisResult;
    try {
      // Extract JSON from the response (it might be wrapped in markdown code blocks)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse AI response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      // Provide a fallback response
      analysisResult = {
        isHealthy: false,
        diseaseName: "Analysis Inconclusive",
        confidenceScore: 0,
        severity: "None",
        symptoms: "Unable to analyze the image. Please ensure the image clearly shows the crop leaves or affected areas.",
        recommendations: "Please upload a clearer image of the crop for accurate analysis."
      };
    }

    return new Response(
      JSON.stringify({
        success: true,
        result: analysisResult,
        analyzedAt: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Disease detection error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to analyze image" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
