"use client";

import { useState, useMemo } from "react";
import { ArrowRight, Bot, Sparkles, Search, X, Plus } from "lucide-react";
import { SKILL_LABELS, INTEREST_LABELS, type Skill } from "@/lib/data";
import type { Preferences } from "@/lib/engine";

const SKILL_KEYS = Object.keys(SKILL_LABELS) as Skill[];
const INTEREST_KEYS = Object.keys(INTEREST_LABELS);

const HOUR_OPTIONS = [
  { id: "low", label: "~5–10 hrs", desc: "A few hours a week" },
  { id: "medium", label: "~15–20 hrs", desc: "Part-time hustle" },
  { id: "high", label: "25+ hrs", desc: "Full-time focus" },
];

const BUDGET_OPTIONS = [
  { id: "low", label: "$0–100", desc: "Start free" },
  { id: "medium", label: "$100–500", desc: "Some runway" },
  { id: "high", label: "$500+", desc: "Ready to invest" },
];

const EXP_OPTIONS = [
  { id: "beginner", label: "New to this", desc: "Starting from scratch" },
  { id: "intermediate", label: "Some experience", desc: "Have done similar" },
  { id: "advanced", label: "Experienced", desc: "Confident in my skills" },
];

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

interface Props {
  onLaunch: (prefs: Preferences) => void;
  loading?: boolean;
}

export default function RevenueForm({ onLaunch, loading }: Props) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [customSkills, setCustomSkills] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [hours, setHours] = useState("medium");
  const [budget, setBudget] = useState("medium");
  const [experience, setExperience] = useState("beginner");
  const [touched, setTouched] = useState(false);

  const valid = skills.length + customSkills.length >= 1 && interests.length >= 1;

  const filteredSkillKeys = useMemo(() => {
    if (!searchQuery.trim()) return SKILL_KEYS;
    const q = searchQuery.toLowerCase();
    return SKILL_KEYS.filter((k) => {
      const label = SKILL_LABELS[k].toLowerCase();
      return label.includes(q);
    });
  }, [searchQuery]);

  const addCustomSkill = (term?: string) => {
    const trimmed = (term ?? searchQuery).trim();
    if (!trimmed) return;
    // Check if it matches any existing skill key
    const match = SKILL_KEYS.find((k) => SKILL_LABELS[k].toLowerCase() === trimmed.toLowerCase());
    if (match) {
      // Select the existing skill instead
      setSkills((s) => (s.includes(match) ? s : [...s, match]));
    } else {
      // Add as a custom skill
      setCustomSkills((s) => (s.includes(trimmed) ? s : [...s, trimmed]));
    }
    setSearchQuery("");
  };

  const removeCustomSkill = (skill: string) => {
    setCustomSkills((s) => s.filter((x) => x !== skill));
  };

  const launch = () => {
    setTouched(true);
    if (!valid) return;
    // Pass custom skills as string[] — engine handles them gracefully
    onLaunch({ skills, interests, hours, budget, experience });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-8 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8">
        {/* Fields of Interest with Search */}
        <section>
          <h3 className="mb-1 text-lg font-semibold">
            Fields of interest <span className="text-emerald-400">*</span>
          </h3>
          <p className="mb-4 text-sm text-slate-400">
            Pick your areas — search for a niche or pick from the list below.
          </p>

          {/* Single search bar — filter + add */}
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search for a field — type and press Enter/+ to add custom ones"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const trimmed = searchQuery.trim();
                  if (trimmed) addCustomSkill();
                }
              }}
              className="w-full rounded-2xl border border-slate-700 bg-slate-800/60 py-3 pl-10 pr-12 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30"
            />
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => addCustomSkill()}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/30"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            )}
          </div>

          {/* Custom skills chips */}
          {customSkills.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                Your custom fields
              </p>
              <div className="flex flex-wrap gap-2">
                {customSkills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-sm font-medium text-cyan-200"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() => removeCustomSkill(s)}
                      className="text-cyan-400/60 hover:text-cyan-300"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {searchQuery && filteredSkillKeys.length === 0 ? (
            <p className="text-sm text-slate-500">
              No matching fields. Use the custom input above to add your niche.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {filteredSkillKeys.map((k) => {
                const active = skills.includes(k);
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSkills((s) => toggle(s, k))}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {SKILL_LABELS[k]}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Interests */}
        <section>
          <h3 className="mb-1 text-lg font-semibold">
            What matters most? <span className="text-emerald-400">*</span>
          </h3>
          <p className="mb-4 text-sm text-slate-400">Pick at least one goal for your income stream.</p>
          <div className="flex flex-wrap gap-2">
            {INTEREST_KEYS.map((k) => {
              const active = interests.includes(k);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setInterests((i) => toggle(i, k))}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {INTEREST_LABELS[k]}
                </button>
              );
            })}
          </div>
        </section>

        {/* Hours */}
        <section>
          <h3 className="mb-4 text-lg font-semibold">How much time can you give it?</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {HOUR_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setHours(o.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  hours === o.id
                    ? "border-emerald-400 bg-emerald-500/10"
                    : "border-slate-700 bg-slate-800/40 hover:border-slate-500"
                }`}
              >
                <div className="font-semibold">{o.label}</div>
                <div className="mt-1 text-xs text-slate-400">{o.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Budget */}
        <section>
          <h3 className="mb-4 text-lg font-semibold">Startup budget</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {BUDGET_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setBudget(o.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  budget === o.id
                    ? "border-emerald-400 bg-emerald-500/10"
                    : "border-slate-700 bg-slate-800/40 hover:border-slate-500"
                }`}
              >
                <div className="font-semibold">{o.label}</div>
                <div className="mt-1 text-xs text-slate-400">{o.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section>
          <h3 className="mb-4 text-lg font-semibold">Your experience level</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {EXP_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setExperience(o.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  experience === o.id
                    ? "border-emerald-400 bg-emerald-500/10"
                    : "border-slate-700 bg-slate-800/40 hover:border-slate-500"
                }`}
              >
                <div className="font-semibold">{o.label}</div>
                <div className="mt-1 text-xs text-slate-400">{o.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {touched && !valid && (
          <p className="text-sm text-rose-400">Pick at least one field and one goal to continue.</p>
        )}

        <button
          onClick={launch}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-8 py-4 text-lg font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Sparkles className="h-5 w-5 animate-pulse" /> Thinking…
            </>
          ) : (
            <>
              Start Revenue Research <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>

      {/* Side panel */}
      <div className="flex flex-col gap-4">
        <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6">
          <div className="mb-3 flex items-center gap-2 text-emerald-300">
            <Bot className="h-5 w-5" />
            <h3 className="font-semibold">How it works</h3>
          </div>
          <ol className="space-y-4 text-sm text-slate-300">
            {[
              ["Tell me about yourself", "Skills, goals, time, budget — 60 seconds."],
              ["I scan the web", "I research proven online income models and current demand."],
              ["You get a ranked shortlist", "Personalized matches with realistic income ranges."],
              ["Follow the playbook", "Step-by-step plan for each opportunity."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-300">
                  {i + 1}
                </span>
                <span>
                  <span className="font-semibold text-slate-100">{t}.</span> {d}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
          <p className="mb-2 font-semibold text-slate-200">Honest numbers</p>
          <p>
            Income ranges reflect realistic outcomes reported by real creators and operators — not
            get-rich-quick claims. Results vary with effort, market, and execution.
          </p>
        </div>
      </div>
    </div>
  );
}