import { Loader2, Sparkles, BriefcaseBusiness, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JobAnalysisResult, ProfileAnalysisResult } from "@/hooks/useRealtimeAnalysis";

interface LiveKeywordPreviewProps {
  jobAnalysis: JobAnalysisResult | null;
  profileSkills: ProfileAnalysisResult | null;
  isAnalyzingJob: boolean;
  isAnalyzingProfile: boolean;
}

const LiveKeywordPreview = ({
  jobAnalysis,
  profileSkills,
  isAnalyzingJob,
  isAnalyzingProfile,
}: LiveKeywordPreviewProps) => {
  const isLoading = isAnalyzingJob || isAnalyzingProfile;
  const hasData = jobAnalysis || profileSkills;

  if (!hasData && !isLoading) return null;

  return (
    <div className="rounded-lg border border-border/60 bg-muted/30 p-4 space-y-3 animate-in fade-in-50 duration-300">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Sparkles className="w-4 h-4 text-primary" />
        Live Analysis
        {isLoading && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
      </div>

      {profileSkills && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <BriefcaseBusiness className="w-3 h-3" />
            Your Skills ({profileSkills.skills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profileSkills.skills.slice(0, 15).map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="text-xs font-normal"
              >
                {skill}
              </Badge>
            ))}
            {profileSkills.skills.length > 15 && (
              <Badge variant="outline" className="text-xs font-normal">
                +{profileSkills.skills.length - 15} more
              </Badge>
            )}
          </div>
        </div>
      )}

      {jobAnalysis && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Tag className="w-3 h-3" />
            Job Keywords ({jobAnalysis.atsKeywords.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {jobAnalysis.atsKeywords.slice(0, 12).map((kw) => {
              const isMatch = profileSkills?.skills.some(
                (s) => s.toLowerCase() === kw.toLowerCase()
              );
              return (
                <Badge
                  key={kw}
                  variant={isMatch ? "default" : "outline"}
                  className={`text-xs font-normal ${isMatch ? "bg-primary/80" : ""}`}
                >
                  {kw}
                </Badge>
              );
            })}
          </div>
          {jobAnalysis.experienceLevel && (
            <p className="text-xs text-muted-foreground">
              Level: <span className="font-medium capitalize text-foreground">{jobAnalysis.experienceLevel}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveKeywordPreview;
