export interface Preferences {
  query?: string;
  fieldOfInterest?: string;
  interest?: string;
  hours?: string;
  budget?: string;
  experience?: string;
  skills?: string[];
}

export interface RankedOpportunity {
  id: string;
  title: string;
  match: number;
  revenue: string;
  timeline: string;
  difficulty: string;
  timeCommitment: string;
  description: string;
  skills?: string[];
}

export const OPPORTUNITIES: RankedOpportunity[] = [
  {
    id: "saas-micro-product",
    title: "Micro-SaaS & App Building",
    match: 50,
    revenue: "$1k–$10k/mo",
    timeline: "4–8 weeks",
    difficulty: "Moderate",
    timeCommitment: "Moderate (15h/wk)",
    description: "Build and launch niche web or mobile applications that solve specific operational problems for recurring subscription revenue.",
    skills: ["coding", "development", "software", "product"],
  },
  {
    id: "freelance-dev",
    title: "Freelance Web Dev & No-Code",
    match: 47,
    revenue: "$1.5k–$9k/mo",
    timeline: "2–4 weeks",
    difficulty: "Easy start",
    timeCommitment: "Moderate (15h/wk)",
    description: "Build custom web apps and automated client workflows using modern stacks and no-code tools.",
    skills: ["coding", "web", "development"],
  },
  {
    id: "digital-products",
    title: "Digital Products Reselling",
    match: 52,
    revenue: "$400–$6k/mo",
    timeline: "2–4 weeks",
    difficulty: "Easy start",
    timeCommitment: "Light (10h/wk)",
    description: "Curate and market high-demand digital templates, assets, and starter kits.",
    skills: ["marketing", "sales"],
  },
  {
    id: "virtual-assistant",
    title: "Virtual Assistant / Ops",
    match: 48,
    revenue: "$1k–$4k/mo",
    timeline: "1–2 weeks",
    difficulty: "Easy start",
    timeCommitment: "Heavy (20h/wk)",
    description: "Provide high-value operational support and workflow automation for growing founders.",
    skills: ["ops", "admin"],
  },
  {
    id: "freelance-design",
    title: "Freelance Design & Branding",
    match: 47,
    revenue: "$1.5k–$8k/mo",
    timeline: "2–3 weeks",
    difficulty: "Easy start",
    timeCommitment: "Moderate (14h/wk)",
    description: "Design brand identities, UI/UX layouts, and marketing assets for clients.",
    skills: ["design", "branding"],
  }
];

export function rankOpportunities(prefs: Preferences): RankedOpportunity[] {
  const query = (prefs.query || prefs.fieldOfInterest || prefs.interest || "").toLowerCase();
  const userSkills = prefs.skills || [];

  const isAppOrSoftware = 
    query.includes("app") || 
    query.includes("software") || 
    query.includes("saas") || 
    query.includes("code") || 
    query.includes("build") ||
    query.includes("development");

  const scored = OPPORTUNITIES.map((o) => {
    const matchedSkills = (o.skills || []).filter((s) => userSkills.includes(s));
    const skillScore = (o.skills || []).length
      ? matchedSkills.length / Math.min((o.skills || []).length, 4)
      : 0;

    let baseMatch = Math.round(40 + skillScore * 30);

    if (isAppOrSoftware) {
      if (o.id === "saas-micro-product") baseMatch = 98;
      if (o.id === "freelance-dev") baseMatch = 90;
    }

    return {
      ...o,
      match: Math.min(baseMatch, 99),
    };
  });

  return scored.sort((a, b) => b.match - a.match);
}
