import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { User } from "./store";

const JWT_SECRET = process.env.JWT_SECRET || "revenue-agent-secret-change-in-production";
const COOKIE_NAME = "ra_token";

export function signToken(user: User): string {
  return jwt.sign({ userId: user.id, email: user.email, name: user.name }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyToken(token: string): { userId: string; email: string; name: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; email: string; name: string };
  } catch {
    return null;
  }
}

export async function getAuthUser(): Promise<{ userId: string; email: string; name: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export { COOKIE_NAME };