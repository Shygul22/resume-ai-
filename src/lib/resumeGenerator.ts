import { supabase } from "@/integrations/supabase/client";
import { ResumeData } from "@/types/resume";

interface LinkedInData {
  rawContent: string;
  sourceUrl: string;
  scrapedAt: string;
}

interface JobAnalysis {
  keywords: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  experienceLevel: string;
  responsibilities: string[];
  qualifications: string[];
  industryTerms: string[];
  atsKeywords: string[];
}

export const generateResumeFromLinkedIn = async (
  linkedinUrl: string,
  jobDescription: string,
  onProgress: (step: string, progress: number, message: string) => void,
  profileContent?: string
): Promise<ResumeData> => {
  let linkedinData: LinkedInData | undefined;
  let jobAnalysis: JobAnalysis | undefined;

  // Step 1: Get profile data (from paste or URL)
  if (profileContent && profileContent.trim().length >= 50) {
    // Use pasted profile content directly
    onProgress("analyzing", 15, "Processing your profile data...");
    linkedinData = {
      rawContent: profileContent,
      sourceUrl: "manual-input",
      scrapedAt: new Date().toISOString()
    };
    console.log("Using manually pasted profile content");
  } else if (linkedinUrl) {
    // Try to scrape LinkedIn profile
    onProgress("analyzing", 15, "Analyzing LinkedIn profile...");
    
    try {
      const { data: scrapeResult, error: scrapeError } = await supabase.functions.invoke("scrape-linkedin", {
        body: { linkedinUrl },
      });

      if (!scrapeError && scrapeResult?.success) {
        linkedinData = scrapeResult.data;
        console.log("LinkedIn profile scraped successfully");
      } else {
        console.warn("LinkedIn scraping failed, will use URL inference:", scrapeError?.message || scrapeResult?.error);
      }
    } catch (err) {
      console.warn("LinkedIn scraping unavailable:", err);
    }
  }

  onProgress("analyzing", 30, "Profile data extracted...");

  // Step 2: Analyze job description (if provided)
  if (jobDescription && jobDescription.trim().length >= 50) {
    onProgress("matching", 45, "Analyzing job requirements...");
    
    try {
      const { data: analysisResult, error: analysisError } = await supabase.functions.invoke("analyze-job", {
        body: { jobDescription },
      });

      if (!analysisError && analysisResult?.success) {
        jobAnalysis = analysisResult.data;
        console.log("Job description analyzed successfully");
      } else {
        console.warn("Job analysis failed:", analysisError?.message || analysisResult?.error);
      }
    } catch (err) {
      console.warn("Job analysis unavailable:", err);
    }
  }

  onProgress("matching", 60, "Matching skills to job requirements...");

  // Step 3: Generate ATS-optimized resume
  onProgress("generating", 75, "Generating ATS-optimized content...");

  const { data, error } = await supabase.functions.invoke("generate-resume", {
    body: { 
      linkedinUrl, 
      jobDescription,
      linkedinData,
      jobAnalysis 
    },
  });

  if (error) {
    console.error("Edge function error:", error);
    throw new Error(error.message || "Failed to generate resume");
  }

  if (!data?.success) {
    console.error("Resume generation failed:", data?.error);
    throw new Error(data?.error || "Failed to generate resume");
  }

  // Complete
  onProgress("complete", 100, "Your resume is ready!");

  return data.data as ResumeData;
};

// Helper to extract username from LinkedIn URL
export const extractLinkedInUsername = (url: string): string | null => {
  const match = url.match(/linkedin\.com\/in\/([^\/\?]+)/);
  return match ? match[1] : null;
};

// Analyze job description separately (for preview)
export const analyzeJobDescription = async (jobDescription: string): Promise<JobAnalysis | null> => {
  if (!jobDescription || jobDescription.trim().length < 50) {
    return null;
  }

  try {
    const { data, error } = await supabase.functions.invoke("analyze-job", {
      body: { jobDescription },
    });

    if (error || !data?.success) {
      return null;
    }

    return data.data as JobAnalysis;
  } catch {
    return null;
  }
};
