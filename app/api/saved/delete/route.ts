import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/jwt";
import { getSavedResultById, deleteSavedResult } from "@/lib/auth/store";

export async function POST(req: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  try {
    const { id } = await req.json();
    const existing = getSavedResultById(id);
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (existing.userId !== auth.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    deleteSavedResult(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Delete error:", e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}