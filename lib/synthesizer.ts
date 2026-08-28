import { RankedOpportunity, Preferences } from "./engine";

export function generateSynthesis(opp: RankedOpportunity, prefs: Preferences): string {
  const timeContext = `With a ${prefs.hours || "medium"} weekly commitment and ${prefs.experience || "beginner"} background`;
  const budgetContext = `operating under a ${prefs.budget || "medium"} startup budget`;
  const userSkills = prefs.skills || [];

  if (opp.id === "saas-micro-product" && userSkills.includes("coding")) {
    return `${timeContext} and ${budgetContext}, your coding background removes the typical technical bottleneck for ${opp.title}, allowing you to bypass weeks of initial setup and go straight to core validation.`;
  }

  return `${timeContext} and ${budgetContext}, **${opp.title}** maximizes your match score (${opp.match}%) by aligning directly with your core strengths, letting you compress the standard timeline outlined in your execution phases.`;
}
