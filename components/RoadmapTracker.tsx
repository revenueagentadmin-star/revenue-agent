"use client";

import { useState } from "react";
import { DetailedPlan, PlanPhase } from "@/data/plans";
import { CheckCircle2, Circle, Clock, Wrench, Trophy, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoadmapTrackerProps {
  planId: string;
  plan: DetailedPlan;
  initialProgress?: Record<string, boolean>;
  savedResultId?: string;
  onProgressUpdate?: (progress: Record<string, boolean>) => void;
}

export function RoadmapTracker({
  planId,
  plan,
  initialProgress = {},
  savedResultId,
  onProgressUpdate,
}: RoadmapTrackerProps) {
  const [progress, setProgress] = useState<Record<string, boolean>>(initialProgress);
  const [saving, setSaving] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [stepDetails, setStepDetails] = useState<Record<string, string>>({});
  const [loadingStep, setLoadingStep] = useState<string | null>(null);

  const allSteps = plan.phases.flatMap((phase, pIdx) =>
    phase.steps.map((_, sIdx) => `${pIdx}-${sIdx}`)
  );
  const completedCount = allSteps.filter((key) => progress[key]).length;
  const progressPercentage = allSteps.length > 0 ? Math.round((completedCount / allSteps.length) * 100) : 0;

  const toggleStep = async (pIdx: number, sIdx: number) => {
    const key = `${pIdx}-${sIdx}`;
    const updated = { ...progress, [key]: !progress[key] };
    setProgress(updated);
    if (onProgressUpdate) onProgressUpdate(updated);

    if (savedResultId) {
      setSaving(true);
      try {
        await fetch(`/api/results/${savedResultId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepProgress: updated }),
        });
      } catch (err) {
        console.error("Failed to save progress", err);
      } finally {
        setSaving(false);
      }
    }
  };

  const toggleExpand = async (pIdx: number, sIdx: number, stepText: string, phaseName: string) => {
    const key = `${pIdx}-${sIdx}`;
    const willExpand = !expandedSteps[key];
    setExpandedSteps((prev) => ({ ...prev, [key]: willExpand }));

    if (willExpand && !stepDetails[key]) {
      setLoadingStep(key);
      try {
        const res = await fetch("/api/synthesize-step", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ step: stepText, phase: phaseName }),
        });
        const data = await res.json();
        if (data.tacticalBreakdown) {
          setStepDetails((prev) => ({ ...prev, [key]: data.tacticalBreakdown }));
        }
      } catch (err) {
        console.error("Failed to fetch step details", err);
      } finally {
        setLoadingStep(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
        <p className="text-muted-foreground text-sm leading-relaxed">{plan.overview}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <div>
              <span className="font-medium text-foreground">Timeline:</span> {plan.totalTimeline}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-primary" />
            <div>
              <span className="font-medium text-foreground">Commitment:</span> {plan.weeklyCommitment}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-primary" />
            <div>
              <span className="font-medium text-foreground">Progress:</span> {progressPercentage}% Complete
            </div>
          </div>
        </div>
        <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300 ease-in-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        {saving && <p className="text-xs text-muted-foreground text-right">Saving progress...</p>}
      </div>

      <div className="flex flex-wrap gap-2 items-center text-xs">
        <span className="font-semibold text-muted-foreground">Recommended Tools:</span>
        {plan.tools.map((tool) => (
          <span key={tool} className="bg-secondary px-2.5 py-1 rounded-md text-secondary-foreground font-medium">
            {tool}
          </span>
        ))}
      </div>

      <div className="space-y-6">
        {plan.phases.map((phase: PlanPhase, pIdx: number) => {
          const phaseStepsKeys = phase.steps.map((_, sIdx) => `${pIdx}-${sIdx}`);
          const phaseCompleted = phaseStepsKeys.filter((k) => progress[k]).length;
          const isPhaseDone = phaseCompleted === phase.steps.length;

          return (
            <div
              key={phase.name}
              className={cn(
                "border rounded-xl p-6 bg-card transition-all duration-200 shadow-sm",
                isPhaseDone && "border-primary/50 bg-primary/5"
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {phase.duration}
                    </span>
                    <h3 className="font-semibold text-lg">{phase.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{phase.goal}</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {phaseCompleted}/{phase.steps.length} completed
                </span>
              </div>

              <div className="py-4 space-y-3">
                {phase.steps.map((step, sIdx) => {
                  const key = `${pIdx}-${sIdx}`;
                  const isChecked = !!progress[key];
                  const isExpanded = !!expandedSteps[key];
                  const isLoading = loadingStep === key;

                  return (
                    <div
                      key={sIdx}
                      className={cn(
                        "border rounded-lg transition-colors overflow-hidden",
                        isChecked ? "bg-muted/40 text-muted-foreground" : "bg-card text-foreground"
                      )}
                    >
                      <div className="flex items-center justify-between p-3 gap-3">
                        <button
                          onClick={() => toggleStep(pIdx, sIdx)}
                          className="flex items-center gap-3 text-left flex-1 hover:opacity-80 transition-opacity"
                        >
                          {isChecked ? (
                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                          )}
                          <span className={cn("text-sm leading-snug", isChecked && "line-through")}>
                            {step}
                          </span>
                        </button>

                        <button
                          onClick={() => toggleExpand(pIdx, sIdx, step, phase.name)}
                          className="text-muted-foreground hover:text-foreground p-1 transition-colors flex items-center gap-1"
                          aria-label="Toggle step details"
                        >
                          {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-3 pt-2 border-t bg-secondary/30 text-xs text-muted-foreground space-y-1.5">
                          <p className="font-semibold text-foreground">AI Tactical Execution Breakdown:</p>
                          <p>{stepDetails[key] || "Synthesizing dynamic tactical advice..."}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-semibold text-foreground">Key Deliverables:</span>
                  <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-0.5">
                    {phase.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-semibold text-foreground">Milestone (Done Looks Like):</span>
                  <p className="text-muted-foreground mt-1 italic">{phase.milestone}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {plan.ongoing && plan.ongoing.length > 0 && (
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-3">
          <h4 className="font-semibold text-sm">Ongoing Weekly Habits</h4>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-muted-foreground">
            {plan.ongoing.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
