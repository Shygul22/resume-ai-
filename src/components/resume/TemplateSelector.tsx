import { Check } from "lucide-react";
import { ResumeTemplate } from "@/types/resume";
import { cn } from "@/lib/utils";

interface TemplateSelectorProps {
  selected: ResumeTemplate;
  onSelect: (template: ResumeTemplate) => void;
}

const templates: { id: ResumeTemplate; name: string; description: string; preview: string }[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean gradient header with a professional look",
    preview: "hero-gradient",
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional black & white design",
    preview: "bg-foreground",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple and elegant with subtle accents",
    preview: "bg-muted",
  },
  {
    id: "executive",
    name: "Executive",
    description: "Bold design for senior professionals",
    preview: "bg-gradient-to-r from-slate-800 to-slate-600",
  },
  {
    id: "creative",
    name: "Creative",
    description: "Vibrant style for creative roles",
    preview: "bg-gradient-to-br from-violet-500 to-fuchsia-500",
  },
];

const TemplateSelector = ({ selected, onSelect }: TemplateSelectorProps) => {
  return (
    <div className="flex gap-4 justify-center flex-wrap">
      {templates.map((template) => (
        <button
          key={template.id}
          onClick={() => onSelect(template.id)}
          className={cn(
            "group relative w-40 rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-soft",
            selected === template.id
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          )}
        >
          {/* Preview */}
          <div className={cn("w-full h-20 rounded-lg mb-3", template.preview)} />
          
          {/* Info */}
          <h4 className="font-semibold text-sm mb-1">{template.name}</h4>
          <p className="text-xs text-muted-foreground">{template.description}</p>

          {/* Selected indicator */}
          {selected === template.id && (
            <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <Check className="w-4 h-4 text-primary-foreground" />
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export default TemplateSelector;
