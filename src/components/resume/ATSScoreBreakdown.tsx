import { useMemo } from "react";
import { CheckCircle2, XCircle, AlertTriangle, TrendingUp, Target, FileSearch, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResumeData } from "@/types/resume";


// Helper: extract important keywords from JD that are missing from resume
function findMissingKeywords(jdLower: string, resumeData: ResumeData): string[] {
  const commonWords = new Set([
    "the", "and", "for", "with", "you", "are", "our", "will", "this", "that",
    "have", "from", "they", "been", "has", "was", "were", "who", "what", "when",
    "where", "which", "about", "their", "would", "could", "should", "into",
    "your", "than", "other", "more", "some", "can", "all", "its", "also",
    "how", "but", "not", "may", "such", "work", "team", "role", "join",
    "ability", "strong", "experience", "years", "including", "etc", "must",
    "required", "preferred", "working", "looking", "help", "well",
    "basic", "simple", "fresher", "information", "users", "clients", "various",
    "assist", "even", "support", "services", "operations", "system", "systems"
  ]);

  const resumeText = [
    resumeData.summary,
    ...resumeData.skills,
    ...resumeData.experience.flatMap((e) => [e.title, e.company, ...e.responsibilities]),
  ].join(" ").toLowerCase();

  const jdWords = jdLower.split(/\W+/).filter((w) => w.length > 3 && !commonWords.has(w));
  const wordFreq = new Map<string, number>();
  jdWords.forEach((w) => wordFreq.set(w, (wordFreq.get(w) || 0) + 1));

  return [...wordFreq.entries()]
    .filter(([word, count]) => count >= 1 && !resumeText.includes(word))
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);
}

interface ATSScoreBreakdownProps {
  resumeData: ResumeData;
  jobDescription: string;
  onAddMissingSkill?: (skill: string) => void;
  onAddSummaryKeyword?: (keyword: string) => void;
  onFixSection?: (section: string) => void;
}

interface ScoreCategory {
  label: string;
  score: number;
  icon: React.ReactNode;
  matched: string[];
  missing: string[];
  tip: string;
}

const ATSScoreBreakdown = ({
  resumeData,
  jobDescription,
  onAddMissingSkill,
  onAddSummaryKeyword,
  onFixSection
}: ATSScoreBreakdownProps) => {
  const analysis = useMemo(() => {
    if (!jobDescription || jobDescription.trim().length < 30) return null;

    const jdLower = jobDescription.toLowerCase();
    const jdWords = new Set(jdLower.split(/\W+/).filter((w) => w.length > 2));

    // Extract key phrases from JD (2-3 word combos)
    const jdPhrases = extractPhrases(jdLower);

    // 1. Skills match
    const resumeSkillsLower = resumeData.skills.map((s) => s.toLowerCase());
    const matchedSkills = resumeData.skills.filter((s) => jdLower.includes(s.toLowerCase()));
    const missingKeywords = findMissingKeywords(jdLower, resumeData);

    // 2. Experience keyword density
    const allResponsibilities = resumeData.experience.flatMap((e) => e.responsibilities).join(" ").toLowerCase();
    const expMatched = [...jdWords].filter((w) => allResponsibilities.includes(w) && w.length > 3);

    // Find missing density keywords (words in JD but not in experience)
    // Filter out common skills to avoid duplication with Skills Match
    const missingDensityKeywords = [...jdWords]
      .filter((w) => !allResponsibilities.includes(w) && w.length > 3 && !resumeSkillsLower.includes(w))
      .sort((a, b) => {
        // Sort by frequency in JD if possible, otherwise simple sort
        const countA = (jdLower.match(new RegExp(a, "g")) || []).length;
        const countB = (jdLower.match(new RegExp(b, "g")) || []).length;
        return countB - countA;
      });

    // 3. Summary alignment
    const summaryLower = resumeData.summary.toLowerCase();
    const summaryMatched = [...jdWords].filter((w) => summaryLower.includes(w) && w.length > 3);

    // Calculate missing summary keywords (high impact words from JD not in Summary)
    // We reuse missingDensityKeywords but filter for things also missing from summary specifically
    const missingSummaryKeywords = [...jdWords]
      .filter((w) => !summaryLower.includes(w) && w.length > 3)
      .sort((a, b) => {
        const countA = (jdLower.match(new RegExp(a, "g")) || []).length;
        const countB = (jdLower.match(new RegExp(b, "g")) || []).length;
        return countB - countA;
      });

    // 4. Section completeness
    const sections = {
      summary: resumeData.summary.length > 20,
      skills: resumeData.skills.length >= 5,
      experience: resumeData.experience.length > 0,
      education: resumeData.education.length > 0,
      certifications: resumeData.certifications.length > 0,
      projects: resumeData.projects.length > 0,
    };
    const completeSections = Object.values(sections).filter(Boolean).length;
    const missingSections = Object.entries(sections)
      .filter(([, v]) => !v)
      .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));

    // Calculate scores
    const skillsScore = resumeData.skills.length > 0
      ? Math.min(100, Math.round((matchedSkills.length / Math.max(resumeData.skills.length, 1)) * 100))
      : 0;

    const keywordDensityScore = jdWords.size > 0
      ? Math.min(100, Math.round((expMatched.length / Math.min(jdWords.size, 30)) * 100))
      : 0;

    const summaryScore = jdWords.size > 0
      ? Math.min(100, Math.round((summaryMatched.length / Math.min(jdWords.size, 15)) * 100))
      : 0;

    const completenessScore = Math.round((completeSections / 6) * 100);

    const categories: ScoreCategory[] = [
      {
        label: "Skills Match",
        score: skillsScore,
        icon: <Target className="w-4 h-4" />,
        matched: matchedSkills,
        missing: missingKeywords.slice(0, 5),
        tip: onAddMissingSkill
          ? "Click on missing skills to instantly add them to your profile."
          : "Add skills from the job description that you genuinely possess.",
      },
      {
        label: "Keyword Density",
        score: keywordDensityScore,
        icon: <FileSearch className="w-4 h-4" />,
        matched: expMatched.slice(0, 8),
        missing: missingDensityKeywords.slice(0, 5),
        tip: onAddMissingSkill
          ? "Click on missing keywords to instantly add them to your profile."
          : "Use action verbs and terminology from the job posting in your bullet points.",
      },
      {
        label: "Summary Alignment",
        score: summaryScore,
        icon: <Zap className="w-4 h-4" />,
        matched: summaryMatched.slice(0, 6),
        missing: missingSummaryKeywords.slice(0, 5),
        tip: onAddSummaryKeyword
          ? "Click on missing keywords to append them to your Summary."
          : "Mirror the job title and key requirements in your professional summary.",
      },
      {
        label: "Section Completeness",
        score: completenessScore,
        icon: <TrendingUp className="w-4 h-4" />,
        matched: Object.entries(sections).filter(([, v]) => v).map(([k]) => k.charAt(0).toUpperCase() + k.slice(1)),
        missing: missingSections,
        tip: onFixSection
          ? "Click on a missing section to open the editor."
          : "Include all standard resume sections for maximum ATS compatibility.",
      },
    ];

    const overallScore = Math.round(
      skillsScore * 0.35 + keywordDensityScore * 0.3 + summaryScore * 0.15 + completenessScore * 0.2
    );

    return { categories, overallScore };
  }, [resumeData, jobDescription]);

  if (!analysis) {
    return (
      <Card className="border-border/60 bg-muted/20">
        <CardContent className="py-8 text-center">
          <AlertTriangle className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            No job description was provided. Add one to see your ATS score breakdown.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { categories, overallScore } = analysis;
  const scoreColor = overallScore >= 75 ? "text-green-500" : overallScore >= 50 ? "text-yellow-500" : "text-destructive";
  const scoreLabel = overallScore >= 75 ? "Strong Match" : overallScore >= 50 ? "Moderate Match" : "Needs Improvement";

  return (
    <Card className="border-border/60 bg-muted/20 animate-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            ATS Score Breakdown
          </span>
          <div className="flex items-center gap-2">
            <span className={`text-3xl font-bold ${scoreColor}`}>{overallScore}%</span>
            <Badge variant="outline" className={`${scoreColor} border-current`}>
              {scoreLabel}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Overall progress */}
        <Progress value={overallScore} className="h-3" />

        {/* Category breakdowns */}
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.label}
              className="rounded-lg border border-border/50 bg-card p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {cat.icon}
                  {cat.label}
                </span>
                <span className={`text-sm font-bold ${cat.score >= 75 ? "text-green-500" : cat.score >= 50 ? "text-yellow-500" : "text-destructive"
                  }`}>
                  {cat.score}%
                </span>
              </div>
              <Progress value={cat.score} className="h-1.5" />

              {cat.matched.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {cat.matched.map((item) => (
                    <Badge
                      key={item}
                      className="text-[10px] font-normal bg-primary/10 text-primary border-primary/20 gap-0.5"
                    >
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {item}
                    </Badge>
                  ))}
                </div>
              )}

              {cat.missing.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {cat.missing.map((item) => {
                    const isInteractive =
                      (onAddMissingSkill && (cat.label === "Skills Match" || cat.label === "Keyword Density")) ||
                      (onAddSummaryKeyword && cat.label === "Summary Alignment") ||
                      (onFixSection && cat.label === "Section Completeness");

                    return (
                      <Badge
                        key={item}
                        variant="outline"
                        className={`text-[10px] font-normal text-destructive border-destructive/20 gap-0.5 ${isInteractive
                          ? "cursor-pointer hover:bg-destructive/10 transition-colors"
                          : ""
                          }`}
                        onClick={() => {
                          if (onAddMissingSkill && (cat.label === "Skills Match" || cat.label === "Keyword Density")) {
                            onAddMissingSkill(item);
                          } else if (onAddSummaryKeyword && cat.label === "Summary Alignment") {
                            onAddSummaryKeyword(item);
                          } else if (onFixSection && cat.label === "Section Completeness") {
                            onFixSection(item);
                          }
                        }}
                        title={
                          cat.label === "Section Completeness" ? "Click to open this section" :
                            cat.label === "Summary Alignment" ? "Click to add to summary" :
                              "Click to add to your resume skills"
                        }
                      >
                        <XCircle className="w-2.5 h-2.5" />
                        {item}
                      </Badge>
                    )
                  })}
                </div>
              )}

              <p className="text-[11px] text-muted-foreground">💡 {cat.tip}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

function extractPhrases(text: string): string[] {
  const words = text.split(/\W+/).filter((w) => w.length > 2);
  const phrases: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    phrases.push(`${words[i]} ${words[i + 1]}`);
  }
  return phrases;
}

export default ATSScoreBreakdown;
