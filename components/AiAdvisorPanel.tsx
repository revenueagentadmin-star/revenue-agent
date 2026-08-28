"use client";

import { useState } from "react";
import { RankedOpportunity } from "@/lib/engine";
import { Sparkles, Send, Bot, User as UserIcon } from "lucide-react";

interface AiAdvisorPanelProps {
  topOpportunity: RankedOpportunity;
  userPreferences: { hours: string; budget: string; experience: string };
}

export function AiAdvisorPanel({ topOpportunity, userPreferences }: AiAdvisorPanelProps) {
  const [messages, setMessages] = useState([
    {
      sender: "ai" as const,
      text: `Based on your ${userPreferences.experience} experience and ${userPreferences.hours} schedule, **${topOpportunity.title}** is optimized for immediate leverage. What part of the execution phase feels most challenging right now?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      let reply = `To address that in ${topOpportunity.title}: `;
      if (userMsg.toLowerCase().includes("time") || userMsg.toLowerCase().includes("hours")) {
        reply += `Since your schedule is capped at ${userPreferences.hours}, compress Phase 1 by reusing templates rather than building from scratch.`;
      } else {
        reply += `Focus exclusively on a 20-minute daily micro-habit to keep momentum steady without burning out.`;
      }
      setMessages((prev) => [...prev, { sender: "ai", text: reply }]);
      setLoading(false);
    }, 700);
  };

  return (
    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2 border-b pb-3">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-lg">AI Strategy & Refinement Companion</h3>
      </div>
      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex items-start gap-3 text-sm ${m.sender === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${m.sender === "ai" ? "bg-primary/10 text-primary" : "bg-secondary"}`}>
              {m.sender === "ai" ? <Bot className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
            </div>
            <div className={`p-3 rounded-xl max-w-[80%] leading-relaxed ${m.sender === "ai" ? "bg-secondary/60" : "bg-primary text-primary-foreground"}`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question or adjust constraints..."
          className="flex-1 bg-secondary/50 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <button type="submit" disabled={loading || !input.trim()} className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
