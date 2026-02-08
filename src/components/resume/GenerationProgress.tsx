import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { GenerationStatus } from "@/types/resume";

interface GenerationProgressProps {
  status: GenerationStatus;
}

const steps = [
  { key: 'analyzing', label: 'Analyzing LinkedIn Profile' },
  { key: 'matching', label: 'Matching with Job Description' },
  { key: 'generating', label: 'Generating ATS-Optimized Resume' },
  { key: 'complete', label: 'Resume Ready!' },
];

const GenerationProgress = ({ status }: GenerationProgressProps) => {
  const currentStepIndex = steps.findIndex(s => s.key === status.step);

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-xl mx-auto">
          <div className="glass-card rounded-2xl p-8 animate-slide-up">
            <h3 className="text-xl font-semibold text-center mb-8">
              Building Your Resume
            </h3>

            {/* Progress Bar */}
            <Progress value={status.progress} className="h-2 mb-8" />

            {/* Steps */}
            <div className="space-y-4">
              {steps.map((step, index) => {
                const isComplete = currentStepIndex > index || status.step === 'complete';
                const isCurrent = step.key === status.step && status.step !== 'complete';
                
                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-4 p-3 rounded-lg transition-all duration-300 ${
                      isCurrent ? 'bg-primary/5' : ''
                    }`}
                  >
                    <div className="flex-shrink-0">
                      {isComplete ? (
                        <CheckCircle2 className="w-6 h-6 text-success" />
                      ) : isCurrent ? (
                        <Loader2 className="w-6 h-6 text-primary animate-spin" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground/30" />
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isComplete
                          ? 'text-success'
                          : isCurrent
                          ? 'text-primary'
                          : 'text-muted-foreground/50'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Current Status Message */}
            <p className="text-center text-sm text-muted-foreground mt-6">
              {status.message}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GenerationProgress;
