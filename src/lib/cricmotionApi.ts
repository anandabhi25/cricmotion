import { assertSupabase } from "./supabase";
import { battingAnalysis, bowlingAnalysis, fieldingAnalysis, venues as fallbackVenues, type AnalysisData, type AnalysisType, type Role, type Skill, type Format } from "../data";

export type ProfileRow = {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  city: string | null;
  role: string | null;
  skill_level: string | null;
  preferred_format: string | null;
  batting_style: string | null;
  bowling_style: string | null;
  training_goal: string | null;
  avatar_url: string | null;
  whatsapp_opt_in: boolean | null;
  created_at: string;
  updated_at: string;
};

export type VenueRow = {
  id: string;
  name: string;
  slug: string;
  locality: string;
  city: string;
  address: string | null;
  price_per_hour: number;
  rating: number;
  best_for: string | null;
  slot_summary: string | null;
  whatsapp_number: string | null;
  upi_enabled: boolean;
  ai_ready: boolean;
  active: boolean;
  cover_image_url: string | null;
};

export type BookingRow = {
  id: string;
  profile_id: string;
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string | null;
  price: number;
  status: string;
  payment_status: string;
  whatsapp_confirmation_sent: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type PracticeSessionRow = {
  id: string;
  booking_id: string;
  profile_id: string;
  session_type: AnalysisType;
  clip_path: string | null;
  clip_bucket: string | null;
  clip_mime_type: string | null;
  clip_duration_seconds: number | null;
  capture_method: string | null;
  captured_at: string | null;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
};

export type AnalysisResultRow = {
  id: string;
  practice_session_id: string;
  profile_id: string;
  analysis_type: AnalysisType;
  overall_score: number;
  title: string | null;
  summary: string | null;
  suggestion: string | null;
  confidence: string | null;
  status: string;
  analyzed_at: string;
  raw_payload: AnalysisData;
  created_at: string;
  updated_at: string;
};

export type CoachReviewRequestRow = {
  id: string;
  profile_id: string;
  analysis_result_id: string | null;
  coach_name: string | null;
  coach_contact: string | null;
  message: string | null;
  status: string;
  requested_at: string;
  responded_at: string | null;
  response_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Venue = {
  id: string;
  name: string;
  location: string;
  price: number;
  facilities: string[];
  aiReadyTags: string[];
  bestFor: string;
  paymentOptions: string[];
  confirmationMode: string;
  verified: boolean;
  nextSlot: string;
  rating: number;
  image: string;
  city: string;
  locality: string;
  aiReady: boolean;
};

export type ProfileInput = {
  fullName: string;
  phone?: string;
  city?: string;
  role?: Role | string;
  skillLevel?: Skill | string;
  preferredFormat?: Format | string;
  battingStyle?: string;
  bowlingStyle?: string;
  trainingGoal?: string;
  avatarUrl?: string;
  whatsappOptIn?: boolean;
  email?: string;
};

export type BookingInput = {
  venueId: string;
  bookingDate?: string;
  startTime?: string;
  endTime?: string | null;
  price: number;
  status?: string;
  paymentStatus?: string;
  notes?: string;
};

export type PracticeSessionInput = {
  bookingId: string;
  sessionType: AnalysisType;
  captureMethod?: string;
  clipPath?: string | null;
  clipBucket?: string | null;
  clipMimeType?: string | null;
  clipDurationSeconds?: number | null;
  capturedAt?: string | null;
};

export type AnalysisInput = {
  practiceSessionId: string;
  analysisType: AnalysisType;
  data: AnalysisData;
};

export function mockAnalysisByType(type: AnalysisType): AnalysisData {
  if (type === "bowling") return bowlingAnalysis;
  if (type === "fielding") return fieldingAnalysis;
  return battingAnalysis;
}

export function toVenue(item: VenueRow): Venue {
  return {
    id: item.id,
    name: item.name,
    location: `${item.locality}, ${item.city}`,
    price: Number(item.price_per_hour),
    facilities: item.best_for ? [item.best_for] : [],
    aiReadyTags: item.ai_ready ? ["AI-ready setup", "Video capture friendly"] : ["Video capture friendly"],
    bestFor: item.best_for ?? "Practice session analysis",
    paymentOptions: item.upi_enabled ? ["UPI", "Pay at Venue"] : ["Pay at Venue"],
    confirmationMode: item.whatsapp_number ? "WhatsApp confirmation" : "Quick confirmation",
    verified: item.active,
    nextSlot: item.slot_summary ?? "Today, 7:00 PM",
    rating: Number(item.rating ?? 0),
    image: item.cover_image_url ?? "/stadium-action-2.jpeg",
    city: item.city,
    locality: item.locality,
    aiReady: item.ai_ready
  };
}

export async function getCurrentUser() {
  const client = assertSupabase();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function getCurrentSession() {
  const client = assertSupabase();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signInWithPassword(email: string, password: string) {
  const client = assertSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUpWithPassword(email: string, password: string, fullName: string) {
  const client = assertSupabase();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const client = assertSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function upsertProfile(userId: string, input: ProfileInput) {
  const client = assertSupabase();
  const payload = {
    id: userId,
    full_name: input.fullName,
    phone: input.phone ?? null,
    email: input.email ?? null,
    city: input.city ?? "Pune",
    role: input.role ?? "player",
    skill_level: input.skillLevel ?? null,
    preferred_format: input.preferredFormat ?? null,
    batting_style: input.battingStyle ?? null,
    bowling_style: input.bowlingStyle ?? null,
    training_goal: input.trainingGoal ?? null,
    avatar_url: input.avatarUrl ?? null,
    whatsapp_opt_in: input.whatsappOptIn ?? true
  };
  const { data, error } = await client.from("profiles").upsert(payload).select("*").single();
  if (error) throw error;
  return data as ProfileRow;
}

export async function fetchMyProfile(userId: string) {
  const client = assertSupabase();
  const { data, error } = await client.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return (data as ProfileRow | null) ?? null;
}

export async function ensureProfileExists(userId: string) {
  const existing = await fetchMyProfile(userId);
  if (existing) {
    return existing;
  }
  return upsertProfile(userId, {
    fullName: "CricMotion Player",
    city: "Pune",
    role: "player",
    whatsappOptIn: true
  });
}

export async function fetchVenues() {
  const client = assertSupabase();
  const { data, error } = await client.from("venues").select("*").eq("active", true).order("rating", { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as VenueRow[];
  if (!rows.length) {
    return {
      venues: fallbackVenues.map((venue) => ({
        id: venue.id,
        name: venue.name,
        location: venue.location,
        price: venue.price,
        facilities: [...venue.facilities],
        aiReadyTags: [...venue.aiReadyTags],
        bestFor: venue.bestFor,
        paymentOptions: [...venue.paymentOptions],
        confirmationMode: venue.confirmationMode,
        verified: venue.verified,
        nextSlot: venue.nextSlot,
        rating: venue.rating,
        image: venue.image,
        city: "Pune",
        locality: venue.location.split(",")[0]?.trim() ?? "Pune",
        aiReady: true
      })),
      fallback: true
    };
  }
  return { venues: rows.map(toVenue), fallback: false };
}

export async function createBooking(userId: string, input: BookingInput) {
  const client = assertSupabase();
  await ensureProfileExists(userId);
  const payload = {
    profile_id: userId,
    venue_id: input.venueId,
    booking_date: input.bookingDate ?? new Date().toISOString().slice(0, 10),
    start_time: input.startTime ?? "19:00:00",
    end_time: input.endTime ?? null,
    price: input.price,
    status: input.status ?? "confirmed",
    payment_status: input.paymentStatus ?? "unpaid",
    whatsapp_confirmation_sent: false,
    notes: input.notes ?? null
  };
  const { data, error } = await client.from("bookings").insert(payload).select("*").single();
  if (error) throw error;
  return data as BookingRow;
}

export async function createPracticeSession(userId: string, bookingId: string, input: PracticeSessionInput) {
  const client = assertSupabase();
  await ensureProfileExists(userId);
  const payload = {
    booking_id: bookingId,
    profile_id: userId,
    session_type: input.sessionType,
    clip_path: input.clipPath ?? null,
    clip_bucket: input.clipBucket ?? null,
    clip_mime_type: input.clipMimeType ?? null,
    clip_duration_seconds: input.clipDurationSeconds ?? null,
    capture_method: input.captureMethod ?? "manual",
    captured_at: input.capturedAt ?? null
  };
  const { data, error } = await client.from("practice_sessions").insert(payload).select("*").single();
  if (error) throw error;
  return data as PracticeSessionRow;
}

export async function updatePracticeSessionClip(sessionId: string, updates: Partial<PracticeSessionInput>) {
  const client = assertSupabase();
  const payload = {
    clip_path: updates.clipPath ?? undefined,
    clip_bucket: updates.clipBucket ?? undefined,
    clip_mime_type: updates.clipMimeType ?? undefined,
    clip_duration_seconds: updates.clipDurationSeconds ?? undefined,
    capture_method: updates.captureMethod ?? undefined,
    captured_at: updates.capturedAt ?? undefined
  };
  const { data, error } = await client.from("practice_sessions").update(payload).eq("id", sessionId).select("*").single();
  if (error) throw error;
  return data as PracticeSessionRow;
}

export async function saveAnalysisResult(userId: string, input: AnalysisInput) {
  const client = assertSupabase();
  await ensureProfileExists(userId);
  const payload = {
    practice_session_id: input.practiceSessionId,
    profile_id: userId,
    analysis_type: input.analysisType,
    overall_score: input.data.score,
    title: input.data.title,
    summary: input.data.summary,
    suggestion: input.data.suggestion,
    confidence: input.data.confidence,
    status: "ready",
    analyzed_at: new Date().toISOString(),
    raw_payload: input.data
  };
  const { data, error } = await client.from("analysis_results").insert(payload).select("*").single();
  if (error) throw error;
  return data as AnalysisResultRow;
}

export async function fetchLatestAnalysis(userId: string, analysisType?: AnalysisType) {
  const client = assertSupabase();
  let query = client.from("analysis_results").select("*").eq("profile_id", userId).order("analyzed_at", { ascending: false }).limit(1);
  if (analysisType) {
    query = query.eq("analysis_type", analysisType);
  }
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return (data as AnalysisResultRow | null) ?? null;
}

export async function fetchLatestBooking(userId: string) {
  const client = assertSupabase();
  const { data, error } = await client.from("bookings").select("*").eq("profile_id", userId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return (data as BookingRow | null) ?? null;
}

export async function fetchLatestPracticeSession(userId: string) {
  const client = assertSupabase();
  const { data, error } = await client.from("practice_sessions").select("*").eq("profile_id", userId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return (data as PracticeSessionRow | null) ?? null;
}

export async function createCoachReviewRequest(userId: string, analysisResultId?: string | null, message?: string) {
  const client = assertSupabase();
  await ensureProfileExists(userId);
  const payload = {
    profile_id: userId,
    analysis_result_id: analysisResultId ?? null,
    status: "requested",
    requested_at: new Date().toISOString(),
    message: message ?? null
  };
  const { data, error } = await client.from("coach_review_requests").insert(payload).select("*").single();
  if (error) throw error;
  return data as CoachReviewRequestRow;
}

export async function uploadSessionVideo(path: string, file: File) {
  const client = assertSupabase();
  const { data, error } = await client.storage.from("session-videos").upload(path, file, {
    contentType: file.type,
    upsert: false
  });
  if (error) throw error;
  return data;
}

export function getAnalysisFallback(type: AnalysisType) {
  return mockAnalysisByType(type);
}
