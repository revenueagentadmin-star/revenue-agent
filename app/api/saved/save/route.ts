import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getAuthUser } from "@/lib/auth/jwt";
import { saveResult, getUserResults } from "@/lib/auth/store";

export async function POST(req: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  try {
    const { results, preferences, title } = await req.json();
    const saved = {
      id: uuidv4(),
      userId: auth.userId,
      preferences,
      results,
      title: title || `Search - ${new Date().toLocaleDateString()}`,
      createdAt: new Date().toISOString(),
      stepProgress: {},
      notes: "",
    };
    saveResult(saved);
    return NextResponse.json({ saved }, { status: 201 });
  } catch (e) {
    console.error("Save error:", e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}