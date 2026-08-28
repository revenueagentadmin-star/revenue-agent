"use client";

import { useEffect, useState, useRef } from "react";
import { Bot, Search, Network, BarChart3, Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  logs: string[];
  onComplete: () => void;
}

const ICONS = [Search, Bot, Network, BarChart3, Loader2];

export default function ScanningAgent({ logs, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const completeCalled = useRef(false);

  useEffect(() => {
    if (logs.length === 0) return;

    // Still stepping through logs
    if (step < logs.length) {
      const delay = 500 + Math.random() * 400;
      const t = setTimeout(() => setStep((s) => s + 1), delay);
      return () => clearTimeout(t);
    }

    // All steps displayed — mark done and then call onComplete
    if (!done) {
      setDone(true);
    }
    if (done && !completeCalled.current) {
      completeCalled.current = true;
      const t = setTimeout(() => onComplete(), 800);
      return () => clearTimeout(t);
    }
  }, [step, logs, onComplete, done]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
          {done ? (
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          ) : (
            <div className="relative">
              <Bot className="h-10 w-10 text-emerald-400" />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-4 w-4 rounded-full bg-emerald-500" />
              </span>
            </div>
          )}
        </div>

        <h2 className="mb-2 text-2xl font-bold">
          {done ? "Research complete!" : "Revenue Agent is scanning the web"}
        </h2>
        <p className="mb-8 text-slate-400">
          {done
            ? "Building your personalized revenue workflow..."
            : "Analyzing market data, income reports, and demand trends…"}
        </p>

        <div className="space-y-2 text-left">
          {logs.map((log, i) => {
            const Icon = ICONS[i % ICONS.length];
            const active = i === step && !done;
            const finished = i < step || done;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  active
                    ? "bg-emerald-500/10 text-emerald-200"
                    : finished
                      ? "text-slate-400"
                      : "text-slate-700"
                }`}
              >
                {finished ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : active ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-300" />
                ) : (
                  <Icon className="h-4 w-4 shrink-0 text-slate-700" />
                )}
                <span>{log}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
            style={{ width: `${Math.min(100, (step / logs.length) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}