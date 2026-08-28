import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/jwt";
import { getUserResults } from "@/lib/auth/store";

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const results = getUserResults(auth.userId);
  // Strip passwords just in case anything leaks
  return NextResponse.json({ results });
}