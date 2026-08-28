import { getSavedResultById } from "@/store";
import { DETAILED_PLANS } from "@/data/plans";
import { RoadmapTracker } from "@/components/RoadmapTracker";
import { AiAdvisorPanel } from "@/components/AiAdvisorPanel";
import { rankOpportunities } from "@/lib/engine";
import { generateSynthesis } from "@/lib/synthesizer";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ResultDetailPage({ params }: PageProps) {
  const { id } = await params;
  const savedResult = getSavedResultById(id);

  if (!savedResult) {
    notFound();
  }

  const prefs = (savedResult.preferences || {}) as {
    planId?: string;
    hours?: string;
    budget?: string;
    experience?: string;
    query?: string;
    skills?: string[];
  };
  const planKey = prefs.planId || "freelance-writing";
  const plan = DETAILED_PLANS[planKey] || DETAILED_PLANS["freelance-writing"];

  const ranked = rankOpportunities(prefs);
  const topOpp = ranked[0];
  const synthesisText = topOpp ? generateSynthesis(topOpp, prefs) : null;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className="text-xs text-muted-foreground">
          Created on {new Date(savedResult.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{savedResult.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Interactive execution plan and roadmap tracker.
        </p>
      </div>

      {synthesisText && topOpp && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 flex items-start gap-3 shadow-sm">
          <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm text-foreground">AI Strategic Synthesis</h4>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {synthesisText}
            </p>
          </div>
        </div>
      )}

      {topOpp && (
        <AiAdvisorPanel
          topOpportunity={topOpp}
          userPreferences={{
            hours: prefs.hours || "medium",
            budget: prefs.budget || "medium",
            experience: prefs.experience || "beginner",
          }}
        />
      )}

      <RoadmapTracker
        planId={planKey}
        plan={plan}
        initialProgress={savedResult.stepProgress || {}}
        savedResultId={savedResult.id}
      />
    </main>
  );
}
