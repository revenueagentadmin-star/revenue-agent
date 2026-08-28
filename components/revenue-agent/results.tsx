"use client";

import { useState, useMemo } from "react";
import {
  TrendingUp,
  Timer,
  Wallet,
  BarChart3,
  Zap,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Clock,
  DollarSign,
  Flame,
  Target,
  ArrowRight,
  CheckCircle2,
  Star,
  Bookmark,
  BookmarkCheck,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import type { RankedOpportunity } from "@/lib/engine";
import { formatCurrency } from "@/lib/engine";
import { DETAILED_PLANS } from "@/lib/plans";
import { useAuth } from "@/lib/auth/context";

interface Props {
  results: RankedOpportunity[];
  onRestart: () => void;
  preferences?: Record<string, unknown>;
}

export default function ResultsDashboard({ results, onRestart, preferences }: Props) {
  const top5 = useMemo(() => results.slice(0, 5), [results]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const { user } = useAuth();
  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const res = await fetch("/api/saved/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          results: top5,
          preferences: preferences || {},
          title: `Revenue plan - ${new Date().toLocaleDateString()}`,
        }),
      });
      const data = await res.json();
      setSavedId(data.saved?.id || "saved");
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-300">
          <Star className="h-4 w-4" />
          Top 5 revenue workflows for you
        </div>
        <h2 className="mb-2 text-3xl font-bold">Your personal roadmap</h2>
        <p className="text-slate-400">
          Ranked by how well they match your skills, time, and budget. Start with #1.
        </p>

        {/* Save button */}
        {user && (
          <div className="mt-5">
            {savedId ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <BookmarkCheck className="h-4 w-4" /> Saved! View in dashboard
              </Link>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 px-6 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/10 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                Save results to my account
              </button>
            )}
          </div>
        )}
      </div>

      {/* Workflow cards */}
      <div className="space-y-4">
        {top5.map((opp, idx) => (
          <WorkflowCard
            key={opp.id}
            opp={opp}
            rank={idx + 1}
            expanded={expanded === opp.id}
            onToggle={() => toggle(opp.id)}
          />
        ))}
      </div>

      {/* Restart */}
      <div className="mt-8 text-center">
        <button
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-6 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-500"
        >
          <RefreshCw className="h-4 w-4" />
          Start fresh with new preferences
        </button>
      </div>
    </div>
  );
}

function WorkflowCard({
  opp,
  rank,
  expanded,
  onToggle,
}: {
  opp: RankedOpportunity;
  rank: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const detailedPlan = DETAILED_PLANS[opp.id];
  const [planView, setPlanView] = useState<"summary" | "detailed">("summary");

  const timeCommitment = opp.hoursPerWeek <= 10 ? "Light" : opp.hoursPerWeek <= 16 ? "Moderate" : "Heavy";
  const effortColor =
    opp.difficulty <= 2
      ? "text-green-400"
      : opp.difficulty <= 3
        ? "text-amber-400"
        : "text-rose-400";
  const effortLabel = opp.difficulty <= 2 ? "Easy start" : opp.difficulty <= 3 ? "Moderate" : "Challenging";

  return (
    <div
      className={`rounded-3xl border transition ${
        expanded ? "border-emerald-600/50 bg-slate-900" : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
      }`}
    >
      {/* === COLLAPSED HEADER === */}
      <button onClick={onToggle} className="flex w-full items-center gap-4 p-5 text-left sm:p-6">
        {/* Rank */}
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${
            rank === 1
              ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          {rank}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">{opp.title}</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-300">
              <Zap className="h-3 w-3" />
              {opp.match}%
            </span>
          </div>

          {/* Quick stats row */}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-slate-300">{formatCurrency(opp.incomeMin)}–{formatCurrency(opp.incomeMax)}<span className="text-slate-500">/mo</span></span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-cyan-400" />
              <span>{opp.timeToFirstDollar}</span>
            </span>
            <span className={`flex items-center gap-1 ${effortColor}`}>
              <Flame className="h-3.5 w-3.5" />
              {effortLabel}
            </span>
            <span className="flex items-center gap-1 text-slate-500">
              <Timer className="h-3.5 w-3.5" />
              {timeCommitment} ({opp.hoursPerWeek}h/wk)
            </span>
          </div>
        </div>

        <div className="shrink-0 text-slate-600 transition group-hover:text-slate-400">
          {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </button>

      {/* === EXPANDED WORKFLOW === */}
      {expanded && (
        <div className="border-t border-slate-800 px-5 pb-6 pt-0 sm:px-6">
          {/* Tagline + budget */}
          <div className="mb-6 mt-5 flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-xl">
              <p className="text-sm leading-relaxed text-slate-300">{opp.tagline}</p>
              <p className="mt-2 text-sm text-slate-400">{opp.description}</p>
            </div>
            <div className="shrink-0 rounded-2xl border border-slate-700 bg-slate-800/50 p-3 text-center">
              <div className="text-xs text-slate-500">Startup cost</div>
              <div className="text-lg font-bold text-emerald-300">
                {opp.startupCost === 0 ? "Free" : `$${opp.startupCost}`}
              </div>
            </div>
          </div>

          {/* === VIEW TOGGLE === */}
          {detailedPlan && (
            <div className="mb-5 mt-5 flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-800/40 p-1">
              <button
                onClick={() => setPlanView("summary")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  planView === "summary"
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                Summary plan
              </button>
              <button
                onClick={() => setPlanView("detailed")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  planView === "detailed"
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Detailed plan
              </button>
            </div>
          )}

          {/* === SUMMARY VIEW === */}
          {planView === "summary" && (
            <div className="mb-6">
              <div className="space-y-3">
                {opp.steps.map((step, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-300">
                        {i + 1}
                      </div>
                      {i < opp.steps.length - 1 && (
                        <div className="mt-1 h-full w-px bg-slate-700" />
                      )}
                    </div>
                    <div className="flex-1 pb-3 pt-0.5">
                      <p className="text-sm text-slate-200">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === DETAILED PLAN VIEW === */}
          {planView === "detailed" && detailedPlan && (
            <div className="mb-6 space-y-4">
              <p className="text-xs text-slate-500">
                {detailedPlan.overview} — Total timeline: {detailedPlan.totalTimeline}
              </p>
              {detailedPlan.phases.map((phase, pi) => (
                <div key={pi} className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h5 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-300">
                        {pi + 1}
                      </span>
                      {phase.name}
                    </h5>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-slate-700/60 px-2 py-0.5 text-xs text-slate-400">
                      <Timer className="h-3 w-3" />
                      {phase.duration}
                    </span>
                  </div>
                  <p className="mb-2 ml-9 text-xs text-slate-400 italic">{phase.goal}</p>
                  <ul className="ml-9 space-y-1">
                    {phase.steps.map((s, j) => (
                      <li key={j} className="flex gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                        {s}
                      </li>
                    ))}
                  </ul>
                  {phase.tools.length > 0 && (
                    <div className="ml-9 mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-slate-500">Tools:</span>
                      {phase.tools.map((t) => (
                        <span key={t} className="rounded-md bg-slate-700/50 px-2 py-0.5 text-xs text-cyan-200">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="ml-9 mt-2 rounded-lg border border-emerald-800/20 bg-emerald-500/5 px-3 py-2">
                    <span className="text-xs font-medium text-emerald-300">✅ {phase.milestone}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* === PROS / CONS / METRICS GRID === */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
              <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Income trajectory
              </h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Monthly range</span>
                  <span className="font-semibold text-emerald-300">
                    {formatCurrency(opp.incomeMin)} – {formatCurrency(opp.incomeMax)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">First dollar in</span>
                  <span className="text-slate-200">{opp.timeToFirstDollar}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Full ramp</span>
                  <span className="text-slate-200">{opp.rampMonths}</span>
                </div>
                <div className="mt-2">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Passive potential</span>
                    <span>{opp.passivePotential}/5</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                      style={{ width: `${(opp.passivePotential / 5) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
              <h5 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-green-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Pros
              </h5>
              <ul className="space-y-1.5">
                {opp.pros.map((p) => (
                  <li key={p} className="flex gap-2 text-xs text-slate-300">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
              <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                Watch out for
              </h5>
              <ul className="space-y-1.5">
                {opp.cons.map((c) => (
                  <li key={c} className="flex gap-2 text-xs text-slate-300">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sources */}
          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-800/20 p-4">
            <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Research sources
            </h5>
            <ul className="space-y-0.5">
              {opp.sources.map((s) => (
                <li key={s} className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ArrowRight className="h-3 w-3 shrink-0 text-emerald-600" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function BookOpen(props: React.ComponentProps<"svg">) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}