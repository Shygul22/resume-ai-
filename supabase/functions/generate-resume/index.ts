import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ResumeRequest {
  linkedinUrl: string;
  jobDescription?: string;
  linkedinData?: { rawContent: string; sourceUrl: string };
  jobAnalysis?: { keywords: string[]; requiredSkills: string[]; preferredSkills: string[]; atsKeywords: string[] };
  profileContent?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { linkedinUrl, jobDescription, linkedinData, jobAnalysis, profileContent } = (await req.json()) as ResumeRequest;

    if (!linkedinUrl && !profileContent && !linkedinData?.rawContent) {
      return new Response(
        JSON.stringify({ error: "LinkedIn URL or profile content is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generating resume:", { linkedinUrl: !!linkedinUrl, jobDescription: !!jobDescription, linkedinData: !!linkedinData, jobAnalysis: !!jobAnalysis, profileContent: !!profileContent });

    let profileContext = "";
    if (linkedinData?.rawContent) {
      profileContext = `\n\nPROFILE DATA:\n${linkedinData.rawContent}`;
    } else if (profileContent) {
      profileContext = `\n\nPROFILE DATA:\n${profileContent}`;
    }

    let jobContext = "";
    if (jobAnalysis) {
      jobContext = `\n\nJOB ANALYSIS DATA:\n- Keywords: ${jobAnalysis.keywords?.join(", ")}\n- Required Skills: ${jobAnalysis.requiredSkills?.join(", ")}\n- Preferred Skills: ${jobAnalysis.preferredSkills?.join(", ")}\n- ATS Keywords: ${jobAnalysis.atsKeywords?.join(", ")}`;
    }

    const systemPrompt = `You are an expert ATS-optimized resume writer. Analyze LinkedIn profile information and create a professional, job-tailored resume.

IMPORTANT: Respond with ONLY a valid JSON object. No markdown, no code blocks.

JSON structure:
{
  "personalInfo": { "fullName": "string", "email": "string", "phone": "string", "location": "string", "linkedinUrl": "string", "portfolioUrl": "string or null" },
  "summary": "string (2-3 sentences, ATS-optimized)",
  "skills": ["8-12 relevant skills"],
  "experience": [{ "id": "exp-1", "title": "string", "company": "string", "location": "string", "startDate": "string", "endDate": "string", "current": false, "responsibilities": ["3-4 achievement-focused bullets with metrics"] }],
  "education": [{ "id": "edu-1", "degree": "string", "institution": "string", "location": "string", "graduationDate": "string", "gpa": "string or null" }],
  "certifications": [{ "id": "cert-1", "name": "string", "issuer": "string", "date": "string", "credentialId": "string or null" }],
  "projects": [{ "id": "proj-1", "name": "string", "description": "string", "technologies": ["array"], "link": "string or null" }]
}

Guidelines:
1. Use action verbs and quantify achievements
2. Tailor skills to match the job description if provided
3. Include relevant ATS keywords
4. If scraped data is provided, use it accurately`;

    const sourceInfo = linkedinUrl ? `based on this LinkedIn profile URL: ${linkedinUrl}` : "based on the provided profile data";
    const userPrompt = `Create an ATS-optimized resume ${sourceInfo}
${profileContext}${jobContext}
${jobDescription ? `\nTarget job description:\n${jobDescription}\n\nTailor the resume to match this job.` : "Generate a general professional resume."}
${!linkedinData?.rawContent && !profileContent ? `\nNote: No profile data available. Infer from the LinkedIn username "${linkedinUrl?.split("/in/")[1]?.split("/")[0] || "professional"}" and generate appropriate content.` : ""}
Respond with ONLY the JSON object.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;
    if (!content) throw new Error("No content in AI response");

    let resumeData;
    try {
      let cleanContent = content.trim();
      if (cleanContent.startsWith("```json")) cleanContent = cleanContent.slice(7);
      else if (cleanContent.startsWith("```")) cleanContent = cleanContent.slice(3);
      if (cleanContent.endsWith("```")) cleanContent = cleanContent.slice(0, -3);
      resumeData = JSON.parse(cleanContent.trim());
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse resume data");
    }

    console.log("Resume generated successfully");
    return new Response(JSON.stringify({ success: true, data: resumeData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error generating resume:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
