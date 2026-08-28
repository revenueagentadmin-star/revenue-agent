import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/jwt";
import { findUserById } from "@/lib/auth/store";

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  const user = findUserById(auth.userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
}