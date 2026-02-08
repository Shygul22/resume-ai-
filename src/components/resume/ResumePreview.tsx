import { Mail, Phone, MapPin, Linkedin, Globe, Briefcase, GraduationCap, Award, FolderKanban } from "lucide-react";
import { ResumeData } from "@/types/resume";
import { cn } from "@/lib/utils";

interface ResumePreviewProps {
  data: ResumeData;
}

const ResumePreview = ({ data }: ResumePreviewProps) => {
  const styles = {
    container: "bg-card",
    header: "hero-gradient text-primary-foreground",
    sectionTitle: "text-primary border-b-2 border-primary",
    accent: "text-primary",
    skillBg: "bg-secondary text-secondary-foreground",
    techBg: "bg-accent/10 text-accent",
  };

  return (
    <div className={cn("w-full max-w-[8.5in] mx-auto shadow-elevated rounded-lg overflow-hidden", styles.container)}>
      {/* Header */}
      <header className={cn("px-8 py-6", styles.header)}>
        <h1 className="text-3xl font-bold mb-2">{data.personalInfo.fullName || "Your Name"}</h1>
        <div className="flex flex-wrap gap-4 text-sm opacity-90">
          {data.personalInfo.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-4 h-4" />
              {data.personalInfo.email}
            </span>
          )}
          {data.personalInfo.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-4 h-4" />
              {data.personalInfo.phone}
            </span>
          )}
          {data.personalInfo.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {data.personalInfo.location}
            </span>
          )}
          {data.personalInfo.linkedinUrl && (
            <span className="flex items-center gap-1">
              <Linkedin className="w-4 h-4" />
              LinkedIn
            </span>
          )}
          {data.personalInfo.portfolioUrl && (
            <span className="flex items-center gap-1">
              <Globe className="w-4 h-4" />
              Portfolio
            </span>
          )}
        </div>
      </header>

      <div className="px-8 py-6 space-y-6">
        {/* Summary */}
        {data.summary && (
          <section>
            <h2 className={cn("text-lg font-semibold pb-2 mb-3", styles.sectionTitle)}>
              Professional Summary
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {data.summary}
            </p>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section>
            <h2 className={cn("text-lg font-semibold pb-2 mb-3", styles.sectionTitle)}>
              Key Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, index) => (
                <span
                  key={index}
                  className={cn("px-3 py-1 rounded-full text-xs font-medium", styles.skillBg)}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section>
            <h2 className={cn("text-lg font-semibold pb-2 mb-3 flex items-center gap-2", styles.sectionTitle)}>
              <Briefcase className="w-5 h-5" />
              Work Experience
            </h2>
            <div className="space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id} className="border-l-2 border-secondary pl-4 resume-break-item">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-semibold">{exp.title}</h3>
                      <p className={cn("text-sm", styles.accent)}>{exp.company}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{exp.location}</p>
                  <ul className="list-disc list-inside space-y-1">
                    {exp.responsibilities.map((resp, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground">
                        {resp}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <section className="resume-break-item">
            <h2 className={cn("text-lg font-semibold pb-2 mb-3 flex items-center gap-2", styles.sectionTitle)}>
              <GraduationCap className="w-5 h-5" />
              Education
            </h2>
            <div className="space-y-3">
              {data.education.map((edu) => (
                <div key={edu.id} className="flex justify-between items-start resume-break-item">
                  <div>
                    <h3 className="font-semibold">{edu.degree}</h3>
                    <p className={cn("text-sm", styles.accent)}>{edu.institution}</p>
                    {edu.gpa && (
                      <p className="text-xs text-muted-foreground">GPA: {edu.gpa}</p>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{edu.graduationDate}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <section className="resume-break-item">
            <h2 className={cn("text-lg font-semibold pb-2 mb-3 flex items-center gap-2", styles.sectionTitle)}>
              <Award className="w-5 h-5" />
              Certifications
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {data.certifications.map((cert) => (
                <div key={cert.id} className="resume-break-item">
                  <h3 className="font-medium text-sm">{cert.name}</h3>
                  <p className="text-xs text-muted-foreground">{cert.issuer} • {cert.date}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section className="resume-break-item">
            <h2 className={cn("text-lg font-semibold pb-2 mb-3 flex items-center gap-2", styles.sectionTitle)}>
              <FolderKanban className="w-5 h-5" />
              Projects
            </h2>
            <div className="space-y-3">
              {data.projects.map((project) => (
                <div key={project.id} className="resume-break-item">
                  <h3 className="font-semibold">{project.name}</h3>
                  <p className="text-sm text-muted-foreground mb-1">{project.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {project.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className={cn("px-2 py-0.5 rounded text-xs", styles.techBg)}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ResumePreview;
