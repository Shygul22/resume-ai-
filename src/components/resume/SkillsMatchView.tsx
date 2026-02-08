import { CheckCircle2, XCircle, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobAnalysisResult, ProfileAnalysisResult } from "@/hooks/useRealtimeAnalysis";

interface SkillsMatchViewProps {
  jobAnalysis: JobAnalysisResult;
  profileSkills: ProfileAnalysisResult;
  onAddSkill?: (skill: string) => void;
  addedSkills?: string[];
}

const SkillsMatchView = ({ jobAnalysis, profileSkills, onAddSkill, addedSkills = [] }: SkillsMatchViewProps) => {
  const profileSet = new Set([
    ...profileSkills.skills.map((s) => s.toLowerCase()),
    ...addedSkills.map((s) => s.toLowerCase())
  ]);

  const requiredMatches = jobAnalysis.requiredSkills.filter((s) =>
    profileSet.has(s.toLowerCase())
  );
  const requiredMissing = jobAnalysis.requiredSkills.filter(
    (s) => !profileSet.has(s.toLowerCase())
  );
  const preferredMatches = jobAnalysis.preferredSkills.filter((s) =>
    profileSet.has(s.toLowerCase())
  );

  const totalRequired = jobAnalysis.requiredSkills.length || 1;
  const totalPreferred = jobAnalysis.preferredSkills.length || 1;
  const requiredScore = Math.round((requiredMatches.length / totalRequired) * 100);
  const preferredScore = Math.round((preferredMatches.length / totalPreferred) * 100);
  const overallScore = Math.round((requiredScore * 0.7 + preferredScore * 0.3));

  return (
    <Card className="border-border/60 bg-muted/20 animate-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          Skills Match Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall score */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Overall Match</span>
            <span className="font-bold text-primary">{overallScore}%</span>
          </div>
          <Progress value={overallScore} className="h-2" />
        </div>

        {/* Side-by-side */}
        <div className="grid grid-cols-2 gap-4">
          {/* Your matching skills */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Matched ({requiredMatches.length + preferredMatches.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {[...requiredMatches, ...preferredMatches].map((skill) => (
                <Badge key={skill} className="text-xs font-normal bg-primary/15 text-primary border-primary/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* Missing skills */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Missing ({requiredMissing.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {requiredMissing.map((skill) => (
                <Badge
                  key={skill}
                  variant="outline"
                  className={`text-xs font-normal text-destructive border-destructive/30 flex items-center gap-1 ${onAddSkill ? 'cursor-pointer hover:bg-destructive/10 transition-colors' : ''}`}
                  onClick={() => onAddSkill?.(skill)}
                  title={onAddSkill ? "Click to add to your profile" : undefined}
                >
                  <XCircle className="w-3 h-3" />
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {requiredMissing.length > 0 && (
          <p className="text-xs text-muted-foreground border-t border-border/40 pt-2">
            {onAddSkill
              ? "💡 Click on missing skills to instantly add them to your profile."
              : "💡 Consider adding relevant experience or certifications for missing skills to improve your ATS score."}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default SkillsMatchView;
