export interface PlanPhase {
  name: string;
  duration: string;
  goal: string;
  steps: string[];
  deliverables: string[];
  milestone: string;
}

export interface DetailedPlan {
  overview: string;
  totalTimeline: string;
  weeklyCommitment: string;
  tools: string[];
  phases: PlanPhase[];
  ongoing: string[];
}

export const DETAILED_PLANS: Record<string, DetailedPlan> = {
  "saas-micro-product": {
    overview: "Build, validate, and launch a niche micro-SaaS or software application that solves a specific operational pain point for recurring subscription revenue.",
    totalTimeline: "4–8 weeks",
    weeklyCommitment: "15 hours/week",
    tools: ["Next.js", "Tailwind CSS", "Supabase", "Stripe", "Vercel"],
    phases: [
      {
        name: "Phase 1: Validation & Scoping",
        duration: "Weeks 1–2",
        goal: "Validate high willingness to pay before writing complex code.",
        steps: [
          "Identify 10 potential users in a specific target industry experiencing manual workflow friction.",
          "Interview prospects to confirm they currently pay for inferior solutions or lose revenue.",
          "Define the single core feature (MVP) required to solve their primary bottleneck.",
          "Sketch wireframes and secure 3 pre-commitments or letter-of-intent signups."
        ],
        deliverables: ["Validated MVP scope document", "3 user pre-commitments", "Core workflow wireframes"],
        milestone: "Clear validation signal and commitment from at least 3 target users."
      },
      {
        name: "Phase 2: MVP Development",
        duration: "Weeks 3–5",
        goal: "Build a lightning-fast, secure product focusing strictly on core functionality.",
        steps: [
          "Set up authentication and database schemas using Supabase or Firebase.",
          "Build the core user dashboard and data ingestion/processing pipeline.",
          "Integrate Stripe Checkout for recurring monthly subscriptions.",
          "Deploy production build on Vercel with custom domain and SSL."
        ],
        deliverables: ["Functional web application", "Stripe billing integration", "Live production URL"],
        milestone: "End-to-end user signup, core feature execution, and successful test payment."
      },
      {
        name: "Phase 3: Launch & Acquisition",
        duration: "Weeks 6–8",
        goal: "Drive initial beta users and secure first paying subscribers.",
        steps: [
          "Onboard initial beta testers and record feedback sessions.",
          "Fix bugs, optimize page load performance, and refine onboarding flow.",
          "Launch on Product Hunt, Hacker News, and targeted niche communities.",
          "Initiate direct cold outreach to your interview pool offering discounted early access."
        ],
        deliverables: ["First paying subscribers", "Feedback tracking CRM", "Public launch posts"],
        milestone: "First recurring revenue payment processed via Stripe."
      }
    ],
    ongoing: [
      "Review user analytics and error tracking logs daily.",
      "Ship one high-requested feature or polish item weekly.",
      "Engage in community discussions and outbound customer acquisition."
    ]
  },
  "freelance-dev": {
    overview: "Rebuild local business websites, set up high-converting landing pages, and transition clients into lucrative monthly care retainers.",
    totalTimeline: "2–4 weeks",
    weeklyCommitment: "15 hours/week",
    tools: ["Next.js", "WordPress / Webflow", "Loom", "Google PageSpeed", "Stripe"],
    phases: [
      {
        name: "Phase 1: Portfolio Foundations",
        duration: "Week 1",
        goal: "Build 2–3 high-converting portfolio samples targeting local businesses with outdated websites.",
        steps: [
          "Build 2–3 portfolio sites focusing on speed, mobile responsiveness, and clear bookings/conversions.",
          "Document each project as a clear case study (Problem -> Solution -> Result).",
          "Set up your own service offer site with transparent packages and pricing."
        ],
        deliverables: ["2-3 portfolio rebuilds", "Case study documentation", "Offer landing page"],
        milestone: "Live portfolio ready to share with prospective clients."
      },
      {
        name: "Phase 2: Outbound Engine",
        duration: "Weeks 2–3",
        goal: "Build a list of 200 local prospects and secure meetings via 1-minute video audits.",
        steps: [
          "Build a prospect list of 200 local businesses with outdated sites using Google Maps.",
          "Record 1-minute Loom video audits highlighting mobile friction and lost conversions.",
          "Send 20 personalized outreach messages daily via email or Instagram DM.",
          "Track replies in your CRM and follow up consistently on day 3."
        ],
        deliverables: ["200-lead CRM database", "Personalized video audits sent", "Active booking pipeline"],
        milestone: "First discovery call or audit walkthrough booked."
      },
      {
        name: "Phase 3: Delivery & Retainers",
        duration: "Week 4+",
        goal: "Deliver exceptional client work and upsell recurring monthly maintenance plans.",
        steps: [
          "Send fixed-scope proposals requiring 50% upfront payment.",
          "Deliver projects on time with a Loom handover guide and 30-day support window.",
          "Secure Google reviews, video testimonials, and client referrals.",
          "Pitch $500–$1,500/mo care plans covering updates, hosting, and analytics."
        ],
        deliverables: ["Signed client contracts", "Completed website handovers", "Recurring care plan signups"],
        milestone: "First recurring monthly retainer secured."
      }
    ],
    ongoing: [
      "Send 10 new cold outreach messages daily.",
      "Publish completed case studies on LinkedIn.",
      "Manage weekly client care plan updates."
    ]
  }
};
