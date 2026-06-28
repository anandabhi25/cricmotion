import { STORAGE_KEYS, type Booking, type PlayerProfile } from "./data";

export function readJSON<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveProfile(profile: PlayerProfile) {
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}

export function saveBooking(booking: Booking) {
  localStorage.setItem(STORAGE_KEYS.booking, JSON.stringify(booking));
}

export function saveAnalysisType(type: "batting" | "bowling" | "fielding") {
  localStorage.setItem(STORAGE_KEYS.analysisType, type);
}

export function saveCoachReviewRequested(value: boolean) {
  localStorage.setItem(STORAGE_KEYS.coachReviewRequested, JSON.stringify(value));
}

export function clearDemo() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}
