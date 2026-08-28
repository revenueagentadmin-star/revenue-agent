import { NextResponse } from "next/server";
import { saveResult } from "@/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, preferences } = body;
    const id = saveResult({
      title: title || "Revenue Opportunity Plan",
      preferences: preferences || {},
      stepProgress: {},
    });
    return NextResponse.json({ id });
  } catch (e) {
    console.error("Error creating result:", e);
    return NextResponse.json({ error: "Failed to create result" }, { status: 500 });
  }
}
