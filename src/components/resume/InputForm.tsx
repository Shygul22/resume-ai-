import { useState } from "react";
import { User, Loader2, ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import LiveKeywordPreview from "./LiveKeywordPreview";
import SkillsMatchView from "./SkillsMatchView";
import { useRealtimeAnalysis } from "@/hooks/useRealtimeAnalysis";

interface InputFormProps {
  onSubmit: (linkedinUrl: string, jobDescription: string, profileContent?: string) => void;
  isLoading: boolean;
}

const InputForm = ({ onSubmit, isLoading }: InputFormProps) => {
  const [jobDescription, setJobDescription] = useState("");
  const [profileContent, setProfileContent] = useState("");

  const {
    jobAnalysis,
    profileSkills,
    isAnalyzingJob,
    isAnalyzingProfile,
    debouncedAnalyzeJob,
    debouncedAnalyzeProfile,
  } = useRealtimeAnalysis();

  const handleJobDescriptionChange = (value: string) => {
    setJobDescription(value);
    debouncedAnalyzeJob(value);
  };

  const handleProfileContentChange = (value: string) => {
    setProfileContent(value);
    debouncedAnalyzeProfile(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (profileContent.trim()) {
      onSubmit("", jobDescription, profileContent);
    } else {
      toast.error("Please enter your profile content");
    }
  };

  const isFormValid = profileContent.trim().length >= 50;

  /* Live keyword preview */
  const [addedSkills, setAddedSkills] = useState<string[]>([]);

  const handleAddSkill = (skill: string) => {
    const newContent = profileContent.trim()
      ? `${profileContent}\n- ${skill}`
      : `- ${skill}`;

    setProfileContent(newContent);
    setAddedSkills(prev => [...prev, skill]);
    debouncedAnalyzeProfile(newContent);
    toast.success(`Allocated skill "${skill}" to your profile`);
  };

  const showMatchView = jobAnalysis && profileSkills;

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <Card className="max-w-2xl mx-auto glass-card animate-slide-up">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold">Get Started</CardTitle>
            <CardDescription className="text-base">
              Provide your profile data and job description to generate a tailored resume
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="space-y-2">
                <Label htmlFor="profileContent" className="flex items-center gap-2 text-sm font-medium">
                  <User className="w-4 h-4 text-primary" />
                  Your Profile Content
                </Label>
                <Textarea
                  id="profileContent"
                  placeholder="Paste your LinkedIn profile content here...&#10;&#10;Include:&#10;• Your name and headline&#10;• Work experience (company, title, dates, responsibilities)&#10;• Education (school, degree, dates)&#10;• Skills&#10;• Certifications&#10;&#10;Tip: Go to your LinkedIn profile, select all text (Ctrl+A), copy (Ctrl+C), and paste here."
                  value={profileContent}
                  onChange={(e) => handleProfileContentChange(e.target.value)}
                  className="min-h-[200px] resize-none font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Copy and paste your LinkedIn profile page content for accurate resume generation.
                </p>
              </div>

              {/* Job Description Input */}
              <div className="space-y-2">
                <Label htmlFor="jobDescription" className="flex items-center gap-2 text-sm font-medium">
                  <FileText className="w-4 h-4 text-accent" />
                  Job Description
                  <span className="text-muted-foreground font-normal">(Optional but recommended)</span>
                </Label>
                <Textarea
                  id="jobDescription"
                  placeholder="Paste the job description here to tailor your resume..."
                  value={jobDescription}
                  onChange={(e) => handleJobDescriptionChange(e.target.value)}
                  className="min-h-[150px] resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Adding a job description helps us optimize your resume for ATS and keyword matching.
                </p>
              </div>

              {/* Live keyword preview */}
              <LiveKeywordPreview
                jobAnalysis={jobAnalysis}
                profileSkills={profileSkills}
                isAnalyzingJob={isAnalyzingJob}
                isAnalyzingProfile={isAnalyzingProfile}
              />

              {/* Skills match view */}
              {showMatchView && (
                <SkillsMatchView
                  jobAnalysis={jobAnalysis}
                  profileSkills={profileSkills}
                  onAddSkill={handleAddSkill}
                  addedSkills={addedSkills}
                />
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full"
                disabled={isLoading || !isFormValid}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Resume...
                  </>
                ) : (
                  <>
                    Generate My Resume
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default InputForm;
