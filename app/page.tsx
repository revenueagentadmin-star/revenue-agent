"use client";

import { useState } from "react";
import { rankOpportunities, RankedOpportunity, Preferences } from "@/lib/engine";
import { Sparkles, ArrowRight, Code2, Clock, DollarSign, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hours, setHours] = useState("medium");
  const [budget, setBudget] = useState("medium");
  const [experience, setExperience] = useState("intermediate");
  const [rankedResults, setRankedResults] = useState<RankedOpportunity[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const prefs: Preferences = {
      query,
      hours,
      budget,
      experience,
    };
    const results = rankOpportunities(prefs);
    setRankedResults(results);
    setHasSearched(true);
  };

  const handleSelectOpportunity = async (opp: RankedOpportunity) => {
    setLoadingId(opp.id);
    try {
      const planId = opp.id === "saas-micro-product" ? "saas-micro-product" : "freelance-dev";
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: opp.title,
          preferences: {
            query,
            hours,
            budget,
            experience,
            planId,
          },
        }),
      });
      const data = await res.json();
      if (data.id) {
        router.push(`/results/${data.id}`);
      } else {
        router.push(`/results/default-saas`);
      }
    } catch {
      router.push(`/results/default-saas`);
    } finally {
      setLoadingId(null);
    }
  };

  const isAppQuery = query.toLowerCase().includes("app") || 
                     query.toLowerCase().includes("software") || 
                     query.toLowerCase().includes("saas") || 
                     query.toLowerCase().includes("code") ||
                     query.toLowerCase().includes("build");

  return (
    <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> AI Revenue Agent & Strategy Engine
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Turn Your Skills Into Revenue</h1>
        <p className="text-muted-foreground text-sm max-w-xl mx-auto">
          Enter what you want to build or your field of interest. Our matching engine prioritizes optimal monetization models instantly.
        </p>
      </div>

      <form onSubmit={handleSearch} className="bg-card border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
            What do you want to build or explore?
          </label>
          <div className="relative">
            <Code2 className="absolute left-3.5 top-3.5 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., Building a SaaS app, micro-SaaS, local web agency..."
              className="w-full bg-secondary/50 border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Weekly Hours</label>
            <select
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full bg-secondary/50 border rounded-lg px-3 py-2 text-sm focus:outline-none"
            >
              <option value="light">Light (10h/wk)</option>
              <option value="medium">Moderate (15h/wk)</option>
              <option value="heavy">Heavy (20h+/wk)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Startup Budget</label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full bg-secondary/50 border rounded-lg px-3 py-2 text-sm focus:outline-none"
            >
              <option value="low">Bootstrapped ($0)</option>
              <option value="medium">Moderate ($100–$500)</option>
              <option value="high">Growth ($1k+)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Experience Level</label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full bg-secondary/50 border rounded-lg px-3 py-2 text-sm focus:outline-none"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-primary text-primary-foreground font-medium py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          Generate Revenue Roadmap <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {hasSearched && (
        <div className="space-y-6">
          {isAppQuery && (
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-5 space-y-2">
              <h2 className="font-semibold text-lg text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" /> App & Software Monetization Focus
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Because you searched for &ldquo;{query}&rdquo;, we have elevated software engineering, micro-SaaS, and code-based monetization frameworks to the top of your results.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold text-xl tracking-tight">Top Recommended Opportunities</h3>
            <div className="grid gap-4">
              {rankedResults.map((opp, idx) => (
                <div
                  key={opp.id}
                  className="bg-card border rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-primary/50 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                        #{idx + 1} ({opp.match}% Match)
                      </span>
                      <h4 className="font-semibold text-lg">{opp.title}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">{opp.description}</p>
                    <div className="flex flex-wrap gap-4 pt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-primary" /> {opp.revenue}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-primary" /> {opp.timeline}</span>
                      <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-primary" /> {opp.difficulty}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectOpportunity(opp)}
                    disabled={loadingId === opp.id}
                    className="bg-secondary text-secondary-foreground px-4 py-2.5 rounded-xl text-sm font-medium text-center hover:bg-primary hover:text-primary-foreground transition-colors shrink-0 disabled:opacity-50"
                  >
                    {loadingId === opp.id ? "Loading..." : "View Execution Plan"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
