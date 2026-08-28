export interface SavedResult {
  id: string;
  title: string;
  createdAt: string;
  preferences: any;
  stepProgress?: Record<string, boolean>;
  notes?: string;
  userId?: string;
}

let savedResultsStore: SavedResult[] = [
  {
    id: "default-saas",
    title: "Micro-SaaS & App Building",
    createdAt: new Date().toISOString(),
    preferences: {
      planId: "saas-micro-product",
      query: "Micro-SaaS & App Building",
      hours: "medium",
      budget: "medium",
      experience: "intermediate"
    },
    stepProgress: {},
    notes: ""
  }
];

export function getSavedResults(): SavedResult[] {
  return savedResultsStore;
}

export function getSavedResultById(id: string): SavedResult | undefined {
  return savedResultsStore.find((r) => r.id === id);
}

export function saveResult(result: Omit<SavedResult, "id" | "createdAt">): string {
  const id = Math.random().toString(36).substring(2, 9);
  const newResult: SavedResult = {
    ...result,
    id,
    createdAt: new Date().toISOString(),
    stepProgress: result.stepProgress || {}
  };
  savedResultsStore.unshift(newResult);
  return id;
}

export function updateSavedResult(id: string, updates: Partial<SavedResult>): boolean {
  const item = savedResultsStore.find((r) => r.id === id);
  if (item) {
    Object.assign(item, updates);
    return true;
  }
  return false;
}

export function deleteSavedResult(id: string): boolean {
  const initialLen = savedResultsStore.length;
  savedResultsStore = savedResultsStore.filter((r) => r.id !== id);
  return savedResultsStore.length < initialLen;
}

export function updateStepProgress(id: string, progress: Record<string, boolean>) {
  const item = savedResultsStore.find((r) => r.id === id);
  if (item) {
    item.stepProgress = progress;
  }
}
