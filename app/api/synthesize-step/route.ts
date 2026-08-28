import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { step, phase } = await req.json();
    
    // Generate tactical guidance based on the step and phase
    const tacticalBreakdown = `Action Plan for "${step}" (${phase}): 
1. Define the immediate acceptance criteria and deliverables for this step.
2. Leverage standard templates and proven toolkits to execute in focused sprint blocks.
3. Validate output before proceeding to next milestone.`;

    return NextResponse.json({ tacticalBreakdown });
  } catch (e) {
    console.error("Error synthesizing step:", e);
    return NextResponse.json({ error: "Failed to synthesize step" }, { status: 500 });
  }
}
