import fs from "fs";
import path from "path";

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export interface SavedResult {
  id: string;
  userId: string;
  preferences: Record<string, unknown>;
  results: Record<string, unknown>[];
  title: string;
  createdAt: string;
  stepProgress: Record<string, boolean>;
  notes: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const RESULTS_FILE = path.join(DATA_DIR, "results.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON<T>(file: string, fallback: T): T {
  ensureDir();
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    // corrupt file, reset
  }
  return fallback;
}

function writeJSON<T>(file: string, data: T) {
  ensureDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

// Users
export function getUsers(): User[] {
  return readJSON<User[]>(USERS_FILE, []);
}

export function saveUsers(users: User[]) {
  writeJSON(USERS_FILE, users);
}

export function findUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email === email);
}

export function findUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

// Saved results
export function getSavedResults(): SavedResult[] {
  return readJSON<SavedResult[]>(RESULTS_FILE, []);
}

export function saveResult(result: SavedResult) {
  const all = getSavedResults();
  all.push(result);
  writeJSON(RESULTS_FILE, all);
}

export function getUserResults(userId: string): SavedResult[] {
  return getSavedResults()
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getSavedResultById(id: string): SavedResult | undefined {
  return getSavedResults().find((r) => r.id === id);
}

export function updateSavedResult(
  id: string,
  updates: Partial<Pick<SavedResult, "stepProgress" | "notes">>
) {
  const all = getSavedResults();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  all[idx] = { ...all[idx], ...updates };
  writeJSON(RESULTS_FILE, all);
  return true;
}

export function deleteSavedResult(id: string): boolean {
  const all = getSavedResults();
  const filtered = all.filter((r) => r.id !== id);
  if (filtered.length === all.length) return false;
  writeJSON(RESULTS_FILE, filtered);
  return true;
}