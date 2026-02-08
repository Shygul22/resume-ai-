import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface JobAnalysisResult {
  keywords: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  experienceLevel: string;
  responsibilities: string[];
  qualifications: string[];
  industryTerms: string[];
  atsKeywords: string[];
}

export interface ProfileAnalysisResult {
  skills: string[];
  jobTitles: string[];
  industries: string[];
  yearsExperience: string;
}

export const useRealtimeAnalysis = () => {
  const [jobAnalysis, setJobAnalysis] = useState<JobAnalysisResult | null>(null);
  const [profileSkills, setProfileSkills] = useState<ProfileAnalysisResult | null>(null);
  const [isAnalyzingJob, setIsAnalyzingJob] = useState(false);
  const [isAnalyzingProfile, setIsAnalyzingProfile] = useState(false);
  const jobTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const analyzeJob = useCallback(async (jobDescription: string) => {
    if (!jobDescription || jobDescription.trim().length < 50) {
      setJobAnalysis(null);
      return;
    }

    setIsAnalyzingJob(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-job", {
        body: { jobDescription },
      });

      if (!error && data?.success) {
        setJobAnalysis(data.data);
      }
    } catch (err) {
      console.warn("Job analysis failed:", err);
    } finally {
      setIsAnalyzingJob(false);
    }
  }, []);

  const analyzeProfile = useCallback(async (profileContent: string) => {
    if (!profileContent || profileContent.trim().length < 50) {
      setProfileSkills(null);
      return;
    }

    setIsAnalyzingProfile(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-profile", {
        body: { profileContent },
      });

      if (!error && data?.success) {
        setProfileSkills(data.data);
      }
    } catch (err) {
      console.warn("Profile analysis failed:", err);
    } finally {
      setIsAnalyzingProfile(false);
    }
  }, []);

  const debouncedAnalyzeJob = useCallback((jobDescription: string) => {
    if (jobTimerRef.current) clearTimeout(jobTimerRef.current);
    jobTimerRef.current = setTimeout(() => analyzeJob(jobDescription), 1000);
  }, [analyzeJob]);

  const debouncedAnalyzeProfile = useCallback((profileContent: string) => {
    if (profileTimerRef.current) clearTimeout(profileTimerRef.current);
    profileTimerRef.current = setTimeout(() => analyzeProfile(profileContent), 1000);
  }, [analyzeProfile]);

  useEffect(() => {
    return () => {
      if (jobTimerRef.current) clearTimeout(jobTimerRef.current);
      if (profileTimerRef.current) clearTimeout(profileTimerRef.current);
    };
  }, []);

  return {
    jobAnalysis,
    profileSkills,
    isAnalyzingJob,
    isAnalyzingProfile,
    debouncedAnalyzeJob,
    debouncedAnalyzeProfile,
  };
};
