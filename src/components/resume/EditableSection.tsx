import { useState } from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ResumeData, WorkExperience, Education, Certification, Project } from "@/types/resume";

interface EditableSectionProps {
  data: ResumeData;
  onDataChange: (data: ResumeData) => void;
  activeSections?: string[];
  onActiveSectionsChange?: (sections: string[]) => void;
}

const EditableSection = ({
  data,
  onDataChange,
  activeSections,
  onActiveSectionsChange
}: EditableSectionProps) => {
  const updatePersonalInfo = (field: string, value: string) => {
    onDataChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value },
    });
  };

  const updateSummary = (value: string) => {
    onDataChange({ ...data, summary: value });
  };

  const updateSkills = (skills: string[]) => {
    onDataChange({ ...data, skills });
  };

  const addSkill = () => {
    updateSkills([...data.skills, ""]);
  };

  const removeSkill = (index: number) => {
    updateSkills(data.skills.filter((_, i) => i !== index));
  };

  const updateSkill = (index: number, value: string) => {
    const newSkills = [...data.skills];
    newSkills[index] = value;
    updateSkills(newSkills);
  };

  const addExperience = () => {
    const newExp: WorkExperience = {
      id: crypto.randomUUID(),
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      responsibilities: [""],
    };
    onDataChange({ ...data, experience: [...data.experience, newExp] });
  };

  const updateExperience = (id: string, field: string, value: any) => {
    onDataChange({
      ...data,
      experience: data.experience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    });
  };

  const removeExperience = (id: string) => {
    onDataChange({
      ...data,
      experience: data.experience.filter((exp) => exp.id !== id),
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Accordion
        type="multiple"
        value={activeSections}
        onValueChange={onActiveSectionsChange}
        defaultValue={["personal", "summary", "skills", "experience"]}
        className="space-y-4"
      >
        {/* Personal Information */}
        <AccordionItem value="personal" className="glass-card rounded-xl border-none">
          <AccordionTrigger className="px-6 hover:no-underline">
            <span className="text-lg font-semibold">Personal Information</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={data.personalInfo.fullName}
                  onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={data.personalInfo.email}
                  onChange={(e) => updatePersonalInfo("email", e.target.value)}
                  placeholder="john@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={data.personalInfo.phone}
                  onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={data.personalInfo.location}
                  onChange={(e) => updatePersonalInfo("location", e.target.value)}
                  placeholder="New York, NY"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input
                  id="linkedin"
                  value={data.personalInfo.linkedinUrl}
                  onChange={(e) => updatePersonalInfo("linkedinUrl", e.target.value)}
                  placeholder="https://linkedin.com/in/johndoe"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Summary */}
        <AccordionItem value="summary" className="glass-card rounded-xl border-none">
          <AccordionTrigger className="px-6 hover:no-underline">
            <span className="text-lg font-semibold">Professional Summary</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <Textarea
              value={data.summary}
              onChange={(e) => updateSummary(e.target.value)}
              placeholder="A brief summary of your professional background and career goals..."
              className="min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Tip: Keep it concise (2-4 sentences) and highlight your key strengths.
            </p>
          </AccordionContent>
        </AccordionItem>

        {/* Skills */}
        <AccordionItem value="skills" className="glass-card rounded-xl border-none">
          <AccordionTrigger className="px-6 hover:no-underline">
            <span className="text-lg font-semibold">Key Skills</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="flex flex-wrap gap-2 mb-4">
              {data.skills.map((skill, index) => (
                <div key={index} className="flex items-center gap-1 bg-secondary rounded-full pl-3 pr-1 py-1">
                  <Input
                    value={skill}
                    onChange={(e) => updateSkill(index, e.target.value)}
                    className="h-6 w-24 border-none bg-transparent p-0 text-sm focus-visible:ring-0"
                    placeholder="Skill"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={() => removeSkill(index)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={addSkill}>
              <Plus className="w-4 h-4 mr-1" />
              Add Skill
            </Button>
          </AccordionContent>
        </AccordionItem>

        {/* Experience */}
        <AccordionItem value="experience" className="glass-card rounded-xl border-none">
          <AccordionTrigger className="px-6 hover:no-underline">
            <span className="text-lg font-semibold">Work Experience</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="space-y-6">
              {data.experience.map((exp, index) => (
                <Card key={exp.id} className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 text-destructive"
                    onClick={() => removeExperience(exp.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Job Title</Label>
                        <Input
                          value={exp.title}
                          onChange={(e) => updateExperience(exp.id, "title", e.target.value)}
                          placeholder="Software Engineer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                          placeholder="Tech Company Inc."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          value={exp.startDate}
                          onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                          placeholder="Jan 2022"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          value={exp.current ? "Present" : exp.endDate}
                          onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                          placeholder="Present"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Responsibilities (one per line)</Label>
                        <Textarea
                          value={exp.responsibilities.join("\n")}
                          onChange={(e) =>
                            updateExperience(exp.id, "responsibilities", e.target.value.split("\n"))
                          }
                          placeholder="• Led development of key features...
• Improved system performance by 40%..."
                          className="min-h-[100px]"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" onClick={addExperience}>
                <Plus className="w-4 h-4 mr-2" />
                Add Experience
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default EditableSection;
