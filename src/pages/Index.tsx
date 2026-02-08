import { useState } from "react";
import { toast } from "sonner";
import HeroSection from "@/components/resume/HeroSection";
import InputForm from "@/components/resume/InputForm";
import GenerationProgress from "@/components/resume/GenerationProgress";
import ResumeEditor from "@/components/resume/ResumeEditor";
import ResumePreview from "@/components/resume/ResumePreview";
import { ResumeData, GenerationStatus } from "@/types/resume";
import { generateResumeFromLinkedIn } from "@/lib/resumeGenerator";
import { usePdfDownload } from "@/hooks/usePdfDownload";

const initialResumeData: ResumeData = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedinUrl: "",
  },
  summary: "",
  skills: [],
  experience: [],
  education: [],
  certifications: [],
  projects: [],
};

const Index = () => {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [status, setStatus] = useState<GenerationStatus>({
    step: "idle",
    message: "",
    progress: 0,
  });
  const [isGenerated, setIsGenerated] = useState(false);
  const [lastJobDescription, setLastJobDescription] = useState("");

  const { downloadRef, downloadPdf } = usePdfDownload();

  const handleSubmit = async (linkedinUrl: string, jobDescription: string, profileContent?: string) => {
    setStatus({ step: "analyzing", message: "Starting analysis...", progress: 0 });
    setIsGenerated(false);
    setLastJobDescription(jobDescription);

    try {
      const data = await generateResumeFromLinkedIn(
        linkedinUrl,
        jobDescription,
        (step, progress, message) => {
          setStatus({ step: step as GenerationStatus["step"], message, progress });
        },
        profileContent
      );

      setResumeData(data);
      setIsGenerated(true);
    } catch (error) {
      setStatus({
        step: "error",
        message: "Failed to generate resume. Please try again.",
        progress: 0,
      });
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleDownload = async () => {
    const filename = resumeData.personalInfo.fullName
      ? `${resumeData.personalInfo.fullName.replace(/\s+/g, "_")}_Resume`
      : "Resume";
    await downloadPdf(filename);
  };

  const handleReset = () => {
    setResumeData(initialResumeData);
    setStatus({ step: "idle", message: "", progress: 0 });
    setIsGenerated(false);
  };

  const isLoading = status.step !== "idle" && status.step !== "complete" && status.step !== "error";
  const showProgress = isLoading;
  const showEditor = isGenerated && status.step === "complete";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">R</span>
            </div>
            <span className="font-semibold text-lg">ResumeAI</span>
          </div>
          {isGenerated && (
            <button
              onClick={handleReset}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Start Over
            </button>
          )}
        </div>
      </header>

      <main>
        {!isGenerated && !showProgress && (
          <>
            <HeroSection />
            <InputForm onSubmit={handleSubmit} isLoading={isLoading} />
          </>
        )}

        {showProgress && <GenerationProgress status={status} />}

        {showEditor && (
          <>
            <ResumeEditor
              data={resumeData}
              onDataChange={setResumeData}
              onDownload={handleDownload}
              jobDescription={lastJobDescription}
            />
            {/* Hidden preview for PDF generation - off-screen but rendered fully */}
            <div style={{ position: "absolute", left: "-10000px", top: 0 }}>
              <div ref={downloadRef} style={{ width: "8.5in", backgroundColor: "white", minHeight: "11in", padding: "0" }}>
                <ResumePreview data={resumeData} />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with AI to help you land your dream job</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
