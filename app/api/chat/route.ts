import { NextRequest, NextResponse } from "next/server";
import { OPPORTUNITIES } from "@/lib/data";
import { getSavedResultById } from "@/lib/auth/store";
import { DETAILED_PLANS } from "@/lib/plans";

const SYSTEM_PROMPT = `You are the Revenue Agent AI assistant. You help users understand their revenue opportunities, explain detailed plans, suggest next steps, and answer questions about online income streams.

You have access to:
- A database of 19+ revenue opportunities with income ranges, steps, pros/cons
- Detailed phased implementation plans for each opportunity
- User's saved results and their preferences

Be practical, honest, and specific. Don't hype or make unrealistic promises. When explaining a step, give concrete examples. If you don't know something, say so.

Keep responses concise but detailed enough to be useful.`;

export async function POST(req: NextRequest) {
  try {
    const { messages, savedResultId } = await req.json();
    const lastMsg = messages?.[messages?.length - 1]?.content || "";

    // Build context from saved data if available
    let context = "";
    if (savedResultId) {
      const saved = getSavedResultById(savedResultId);
      if (saved) {
        const topResult = saved.results?.[0] as Record<string, unknown> | undefined;
        if (topResult) {
          const plan = DETAILED_PLANS[topResult.id as string];
          context = `\nUser is working on: ${topResult.title}\n${plan ? `They have a detailed plan with ${plan.phases.length} phases.` : ""}`;
        }
      }
    }

    // Simple local matching for common questions (no external API call)
    const lower = lastMsg.toLowerCase();

    // Try to match a specific opportunity
    const opp = OPPORTUNITIES.find(
      (o) =>
        lower.includes(o.title.toLowerCase().split(" ").slice(0, 2).join(" ")) ||
        o.title.toLowerCase().split(" & ").some((t) => lower.includes(t))
    );

    let reply = "";

    if (opp) {
      const plan = DETAILED_PLANS[opp.id];
      const phases = plan
        ? plan.phases.map((p) => `**${p.name}** (${p.duration}): ${p.goal}`).join("\n")
        : "";

      if (lower.includes("step") || lower.includes("phase") || lower.includes("plan")) {
        reply = `Here's the implementation plan for **${opp.title}**:
${phases}

Each phase has specific tasks, tools, and deliverables to help you make progress.`;
      } else if (
        lower.includes("income") || lower.includes("money") || lower.includes("earn") || lower.includes("$$")
      ) {
        reply = `**${opp.title}** potential: \$${opp.incomeMin}–\$${opp.incomeMax}/month
Time to first dollar: ${opp.timeToFirstDollar}
Full ramp: ${opp.rampMonths}
Difficulty: ${opp.difficulty}/5

This is realistic for someone putting in ~${opp.hoursPerWeek} hrs/week.`;
      } else if (lower.includes("hard") || lower.includes("difficult") || lower.includes("difficulty")) {
        reply = `**${opp.title}** is rated ${opp.difficulty}/5 difficulty.

${opp.difficulty <= 2 ? "Great for beginners — low barrier to start." : opp.difficulty <= 3 ? "Moderate challenge — doable with some preparation." : "Advanced — you'll need experience or be willing to learn."}

${opp.pros.slice(0, 2).join(" • ")}`;
      } else if (lower.includes("start") || lower.includes("begin") || lower.includes("first")) {
        reply = `To get started with **${opp.title}**, here's step 1 from the plan:

**${plan?.phases[0]?.name || "Getting started"}**

${plan?.phases[0]?.steps?.slice(0, 3).join("\n") || opp.steps.slice(0, 3).join("\n")}

Tools you'll need: ${plan?.phases[0]?.tools?.join(", ") || opp.steps.slice(0, 3).join(", ")}
First milestone: ${plan?.phases[0]?.milestone || opp.timeToFirstDollar}`;
      } else {
        reply = `**${opp.title}** — ${opp.tagline}

${opp.description}

Income range: \$${opp.incomeMin}–\$${opp.incomeMax}/mo | Difficulty: ${opp.difficulty}/5 | Requires ~${opp.hoursPerWeek} hrs/week

Want to know about the steps, income potential, or difficulty? Just ask!`;
      }
    } else if (lower.includes("hello") || lower.includes("hi ") || lower.includes("hey") || lower.includes("help")) {
      reply = `Hi! I'm your Revenue Agent assistant. I can help with:

• Explaining any revenue opportunity in more detail
• Walking you through the step-by-step plans
• Answering questions about difficulty, income potential, or startup costs
• Suggesting which opportunity might fit you best

Just ask me about any opportunity or step you're curious about!`;
    } else if (lower.includes("general") || lower.includes("income") || lower.includes("opportunity")) {
      reply = `Here are some popular revenue streams you can explore:

1. **Freelance Writing** — \$800–\$5k/mo, easy start, \$0 cost
2. **Micro-SaaS** — \$1k–\$15k/mo, harder but scalable
3. **Social Media Management** — \$1.5k–\$7k/mo, fast first dollar
4. **Virtual Assistant** — \$1k–\$4k/mo, quickest path to income
5. **Affiliate Marketing** — \$400–\$7k/mo, passive potential

Which one sounds interesting? I can dive into the details!`;
    } else {
      reply = `I'm here to help with your revenue journey! You can ask me about:
• Any specific opportunity (e.g., "Tell me about freelance writing")
• Steps for a plan ("What's the first step for dropshipping?")
• Income or difficulty ("How hard is building a SaaS?")
• General advice ("What's the easiest way to start making money online?")

What would you like to know?`;
    }

    // Add context if user has saved results
    if (context) {
      reply += `\n\n${context}`;
    }

    return NextResponse.json({
      reply,
      sources: opp
        ? opp.sources.map((s) => s.replace(/\s*\(.*?\)\s*/g, "").trim())
        : undefined,
    });
  } catch (e) {
    console.error("Chat error:", e);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}