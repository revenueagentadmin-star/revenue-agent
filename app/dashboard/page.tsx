"use client";

import { useState, useEffect } from "react";
import {
  Bookmark,
  Trash2,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  FileText,
  Sparkles,
  Loader2,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/context";
import { DETAILED_PLANS } from "@/lib/plans";
import { formatCurrency } from "@/lib/engine";
import ChatAssistant from "@/components/revenue-agent/chat";

interface SavedResult {
  id: string;
  title: string;
  results: Record<string, unknown>[];
  preferences: Record<string, unknown>;
  createdAt: string;
  stepProgress: Record<string, boolean>;
  notes: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [results, setResults] = useState<SavedResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [notesText, setNotesText] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/saved/list")
      .then((r) => r.json())
      .then((data) => {
        setResults(data.results || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user, authLoading]);

  const toggleStep = async (resultId: string, stepIdx: string) => {
    const result = results.find((r) => r.id === resultId);
    if (!result) return;
    const progress = { ...result.stepProgress };
    progress[stepIdx] = !progress[stepIdx];
    setResults((prev) =>
      prev.map((r) => (r.id === resultId ? { ...r, stepProgress: progress } : r))
    );
    await fetch("/api/saved/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: resultId, stepProgress: progress }),
    });
  };

  const saveNotes = async (id: string) => {
    await fetch("/api/saved/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, notes: notesText }),
    });
    setResults((prev) =>
      prev.map((r) => (r.id === id ? { ...r, notes: notesText } : r))
    );
    setEditingNotes(null);
  };

  const deleteResult = async (id: string) => {
    if (!confirm("Delete this saved search?")) return;
    await fetch("/api/saved/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setResults((prev) => prev.filter((r) => r.id !== id));
  };

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 text-slate-100">
        <Bookmark className="h-12 w-12 text-slate-600" />
        <h2 className="text-2xl font-bold">Sign in to see your saved plans</h2>
        <p className="text-slate-400">Create an account to save results and track your progress.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" /> Go to the Revenue Agent
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-10">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-300">
              <FileText className="h-4 w-4" />
              {results.length} saved {results.length === 1 ? "plan" : "plans"}
            </div>
            <h1 className="text-3xl font-bold">My Dashboard</h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Sparkles className="h-4 w-4" /> New search
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-12 text-center">
            <Bookmark className="mx-auto mb-4 h-10 w-10 text-slate-600" />
            <h2 className="mb-2 text-xl font-semibold">No saved plans yet</h2>
            <p className="mb-6 text-slate-400">
              Run a search and save your results to track progress here.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Run the Revenue Agent
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result) => {
              const isExpanded = expanded === result.id;
              const top = result.results?.[0] as Record<string, unknown> | undefined;
              const plan = top?.id ? DETAILED_PLANS[top.id as string] : undefined;
              const phases = plan?.phases || [];
              const steps = phases.flatMap((p, pi) =>
                p.steps.map((s, si) => ({ id: `${pi}-${si}`, text: s, phase: p.name }))
              );
              const doneCount = Object.values(result.stepProgress).filter(Boolean).length;
              const totalSteps = steps.length;

              return (
                <div
                  key={result.id}
                  className="rounded-3xl border border-slate-800 bg-slate-900/60 transition hover:border-slate-700"
                >
                  {/* Card header */}
                  <button
                    onClick={() => {
                      setExpanded(isExpanded ? null : result.id);
                      if (isExpanded) setEditingNotes(null);
                    }}
                    className="flex w-full items-center gap-4 p-5 text-left sm:p-6"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10">
                      <Bookmark className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{result.title}</h3>
                      <p className="text-xs text-slate-500">
                        {new Date(result.createdAt).toLocaleDateString()} •{" "}
                        {top?.title as string}{" "}
                        {totalSteps > 0 && `• ${doneCount}/${totalSteps} steps done`}
                      </p>
                    </div>
                    <div className="shrink-0 text-slate-600">
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </div>
                  </button>

                  {/* Expanded */}
                  {isExpanded && (
                    <div className="border-t border-slate-800 px-5 pb-6 pt-5 sm:px-6">
                      {/* Top result summary */}
                      {top && (
                        <div className="mb-6 rounded-2xl border border-slate-700 bg-slate-800/40 p-4">
                          <div className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                            Top opportunity
                          </div>
                          <div className="text-lg font-semibold">{top.title as string}</div>
                          <div className="mt-1 text-sm text-slate-400">
                            {top.tagline as string}
                          </div>
                        </div>
                      )}

                      {/* Step checklist */}
                      {steps.length > 0 && (
                        <div className="mb-6">
                          <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            Action steps{totalSteps > 0 && ` (${doneCount}/${totalSteps})`}
                          </h4>

                          {/* Progress bar */}
                          {totalSteps > 0 && (
                            <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all"
                                style={{ width: `${(doneCount / totalSteps) * 100}%` }}
                              />
                            </div>
                          )}

                          <div className="space-y-1">
                            {steps.map((step) => {
                              const done = result.stepProgress[step.id] || false;
                              return (
                                <button
                                  key={step.id}
                                  onClick={() => toggleStep(result.id, step.id)}
                                  className={`flex w-full items-start gap-3 rounded-xl px-4 py-2.5 text-left text-sm transition ${
                                    done
                                      ? "bg-emerald-500/5 text-slate-400 line-through"
                                      : "bg-slate-800/40 text-slate-300 hover:bg-slate-800"
                                  }`}
                                >
                                  {done ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                  ) : (
                                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                                  )}
                                  <span className="flex-1">{step.text}</span>
                                  <span className="shrink-0 text-xs text-slate-600">{step.phase}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      <div className="mb-4">
                        <h4 className="mb-2 text-sm font-semibold text-slate-400">Notes</h4>
                        {editingNotes === result.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={notesText}
                              onChange={(e) => setNotesText(e.target.value)}
                              placeholder="Add your notes, ideas, or questions..."
                              rows={3}
                              className="w-full rounded-2xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/50"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => saveNotes(result.id)}
                                className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingNotes(null)}
                                className="rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-400 transition hover:border-slate-500"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2">
                            <p
                              className="flex-1 cursor-pointer rounded-xl border border-slate-800 bg-slate-800/30 px-4 py-3 text-sm text-slate-400 transition hover:border-slate-700"
                              onClick={() => {
                                setEditingNotes(result.id);
                                setNotesText(result.notes || "");
                              }}
                            >
                              {result.notes || "Click to add notes..."}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => deleteResult(result.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-rose-800/40 px-4 py-2 text-xs font-medium text-rose-400 transition hover:border-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating chat */}
      <ChatAssistant />
    </main>
  );
}