import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { VideoSession } from "@shared/schema";

interface ProgressTrackerProps {
  session: VideoSession;
}

const STAGES = [
  { key: "uploading", label: "Upload" },
  { key: "analyzing", label: "Analyze" },
  { key: "cutting", label: "Cut" },
  { key: "completed", label: "Ready" },
] as const;

export function ProgressTracker({ session }: ProgressTrackerProps) {
  const currentStageIndex = STAGES.findIndex((s) => s.key === session.status);

  return (
    <div className="sticky top-0 z-50 bg-card border-b border-card-border">
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          {STAGES.map((stage, index) => {
            const isCompleted = index < currentStageIndex;
            const isCurrent = index === currentStageIndex;
            const isPending = index > currentStageIndex;

            return (
              <div key={stage.key} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`
                      flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300
                      ${isCompleted ? "bg-primary border-primary" : ""}
                      ${isCurrent ? "bg-primary/20 border-primary" : ""}
                      ${isPending ? "bg-background border-border" : ""}
                    `}
                    data-testid={`progress-stage-${stage.key}`}
                  >
                    {isCompleted && <CheckCircle2 className="w-6 h-6 text-primary-foreground" />}
                    {isCurrent && <Loader2 className="w-6 h-6 text-primary animate-spin" />}
                    {isPending && <Circle className="w-6 h-6 text-muted-foreground" />}
                  </div>
                  
                  <span
                    className={`
                      mt-2 text-sm font-medium transition-colors
                      ${isCurrent ? "text-foreground" : "text-muted-foreground"}
                    `}
                  >
                    {stage.label}
                  </span>
                </div>

                {index < STAGES.length - 1 && (
                  <div
                    className={`
                      h-1 flex-1 mx-2 transition-all duration-300 rounded-full
                      ${isCompleted ? "bg-primary" : "bg-border"}
                    `}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">
              {session.status === "analyzing" && "Detecting interesting scenes..."}
              {session.status === "cutting" && "Creating clips..."}
              {session.status === "uploading" && "Uploading video..."}
            </span>
            <span className="font-mono text-foreground" data-testid="text-progress">
              {session.progress}%
            </span>
          </div>
          <div className="w-full bg-border rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300 ease-out"
              style={{ width: `${session.progress}%` }}
              data-testid="progress-bar"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
