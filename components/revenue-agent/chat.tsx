"use client";

import { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Loader2,
  ChevronDown,
  ExternalLink,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

interface Props {
  savedResultId?: string;
}

export default function ChatAssistant({ savedResultId }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const newMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, newMsg]);
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, newMsg],
          savedResultId,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply, sources: data.sources },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I hit an error. Please try again." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-40 flex w-[380px] max-w-[calc(100vw-2rem)] flex-col rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between rounded-t-3xl border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15">
                <Bot className="h-4 w-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-sm font-semibold">Revenue Assistant</div>
                <div className="text-xs text-slate-500">Ask me anything</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-slate-500 transition hover:text-slate-300"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: 400 }}>
            {messages.length === 0 && (
              <div className="rounded-2xl bg-slate-800/40 p-4 text-sm text-slate-400">
                <p className="mb-1 font-medium text-slate-300">Hi! I&apos;m your Revenue Agent assistant 👋</p>
                <p>Ask me anything about any opportunity, step, or plan. For example:</p>
                <ul className="mt-2 space-y-1 text-xs">
                  <li>• &quot;Explain the first step of freelance writing&quot;</li>
                  <li>• &quot;How much can I earn with a newsletter?&quot;</li>
                  <li>• &quot;What tools do I need for dropshipping?&quot;</li>
                </ul>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    msg.role === "user" ? "bg-cyan-500/15" : "bg-emerald-500/15"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="h-3.5 w-3.5 text-cyan-300" />
                  ) : (
                    <Bot className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-cyan-500/10 text-slate-200"
                      : "bg-slate-800/60 text-slate-200"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 border-t border-slate-700 pt-2">
                      <div className="mb-1 text-xs font-medium text-slate-500">Sources</div>
                      {msg.sources.map((s, si) => (
                        <div key={si} className="flex items-center gap-1 text-xs text-slate-400">
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          {s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                  <Bot className="h-3.5 w-3.5 text-emerald-400" />
                </div>
                <div className="rounded-2xl bg-slate-800/60 px-4 py-2.5">
                  <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-800 p-3">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask about any step or opportunity..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                className="flex-1 rounded-2xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/50"
              />
              <button
                onClick={send}
                disabled={!input.trim() || busy}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-slate-950 transition hover:bg-emerald-400 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}