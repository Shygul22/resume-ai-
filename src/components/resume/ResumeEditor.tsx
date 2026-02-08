import { useState } from "react";
import { Download, Edit3, Eye, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResumeData } from "@/types/resume";
import ResumePreview from "./ResumePreview";
import EditableSection from "./EditableSection";
import ATSScoreBreakdown from "./ATSScoreBreakdown";

import { toast } from "sonner";

interface ResumeEditorProps {
  data: ResumeData;
  onDataChange: (data: ResumeData) => void;
  onDownload: () => void;
  jobDescription?: string;
}

const ResumeEditor = ({ data, onDataChange, onDownload, jobDescription = "" }: ResumeEditorProps) => {
  const [activeTab, setActiveTab] = useState("preview");
  const [activeSections, setActiveSections] = useState<string[]>(["personal", "summary", "skills", "experience"]);

  const handleAddMissingSkill = (skill: string) => {
    // Check if skill already exists (case insensitive)
    if (data.skills.some(s => s.toLowerCase() === skill.toLowerCase())) {
      toast.info(`Skill "${skill}" is already in your list`);
      return;
    }

    const updatedData = {
      ...data,
      skills: [...data.skills, skill]
    };
    onDataChange(updatedData);
    toast.success(`added "${skill}" to your resume skills`);
  };

  const handleAddSummaryKeyword = (keyword: string) => {
    const updatedData = {
      ...data,
      summary: data.summary ? `${data.summary} ${keyword}` : keyword
    };
    onDataChange(updatedData);
    toast.success(`added "${keyword}" to summary`);
  };

  const handleFixSection = (sectionName: string) => {
    const sectionMap: Record<string, string> = {
      "Summary": "summary",
      "Skills": "skills",
      "Experience": "experience",
      "Education": "education",
      "Certifications": "education", // mapping to education/certs if they share or just assume education for now
      "Projects": "experience" // mapping projects to experience usually or separate
    };

    // Default to lowercase if not found
    const sectionId = sectionMap[sectionName] || sectionName.toLowerCase();

    // Ensure section is open
    if (!activeSections.includes(sectionId)) {
      setActiveSections([...activeSections, sectionId]);
    }

    // Switch to edit tab
    setActiveTab("edit");
    toast.info(`Opened ${sectionName} section for editing`);
  };

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-2">Your Resume is Ready!</h2>
            <p className="text-muted-foreground">
              Preview, customize, and download your ATS-optimized resume.
            </p>
          </div>
          <Button variant="hero" size="lg" onClick={onDownload}>
            <Download className="w-5 h-5" />
            Download PDF
          </Button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-lg mx-auto grid-cols-3 mb-8">
            <TabsTrigger value="preview" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="edit" className="flex items-center gap-2">
              <Edit3 className="w-4 h-4" />
              Edit
            </TabsTrigger>
            <TabsTrigger value="ats" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              ATS Score
            </TabsTrigger>
          </TabsList>

          <TabsContent value="preview" className="animate-fade-in">
            <div className="overflow-x-auto pb-4">
              <ResumePreview data={data} />
            </div>
          </TabsContent>

          <TabsContent value="edit" className="animate-fade-in">
            <EditableSection
              data={data}
              onDataChange={onDataChange}
              activeSections={activeSections}
              onActiveSectionsChange={setActiveSections}
            />
          </TabsContent>

          <TabsContent value="ats" className="animate-fade-in">
            <div className="max-w-3xl mx-auto">
              <ATSScoreBreakdown
                resumeData={data}
                jobDescription={jobDescription}
                onAddMissingSkill={handleAddMissingSkill}
                onAddSummaryKeyword={handleAddSummaryKeyword}
                onFixSection={handleFixSection}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default ResumeEditor;
