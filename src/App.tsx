import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Dumbbell,
  Medal,
  MapPin,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Upload,
  UserRound,
  Waves,
  Zap
} from "lucide-react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  battingAnalysis,
  bowlingAnalysis,
  fieldingAnalysis,
  coaches,
  puneLocalities,
  type AnalysisData,
  type AnalysisType,
  type Format,
  type PlayerProfile,
  type Role,
  type Skill
} from "./data";
import { clearDemo, saveAnalysisType, saveBooking, saveCoachReviewRequested, saveProfile } from "./storage";
import { RequireAuth } from "./auth/RequireAuth";
import { useAuth } from "./auth/AuthProvider";
import {
  createBooking,
  createCoachReviewRequest,
  createPracticeSession,
  fetchLatestAnalysis,
  fetchLatestBooking,
  fetchLatestPracticeSession,
  fetchMyProfile,
  fetchVenues,
  mockAnalysisByType,
  signInWithPassword,
  signOut,
  signUpWithPassword,
  saveAnalysisResult,
  updatePracticeSessionClip,
  uploadSessionVideo,
  upsertProfile,
  type AnalysisResultRow,
  type BookingRow,
  type PracticeSessionRow,
  type Venue
} from "./lib/cricmotionApi";
import { hasSupabaseConfig } from "./lib/supabase";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/onboarding" element={<RequireAuth><OnboardingPage /></RequireAuth>} />
      <Route path="/venues" element={<VenuesPage />} />
      <Route path="/session" element={<RequireAuth><SessionPage /></RequireAuth>} />
      <Route path="/analysis" element={<RequireAuth><AnalysisPage /></RequireAuth>} />
      <Route path="/progress" element={<RequireAuth><ProgressPage /></RequireAuth>} />
      <Route path="/coach-review" element={<RequireAuth><CoachReviewPage /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function Shell({
  title,
  subtitle,
  children,
  showBack = false,
  showIntro = true
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  showBack?: boolean;
  showIntro?: boolean;
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <div className="app-shell">
      <div className="bg-orb orb-a" />
      <div className="bg-orb orb-b" />
      <div className="container">
        <header className="topbar">
          <div className="top-left">
            {showBack ? (
              <button className="back-btn" onClick={() => navigate("/")}>
                <ChevronRight size={15} className="back-icon" />
                Back
              </button>
            ) : null}
            <Link to="/" className="brand" aria-label="Go to CricMotion landing page">
              <div className="brand-mark">
                <Waves size={16} />
              </div>
              <div>
                <div className="brand-name">CricMotion</div>
                <div className="brand-sub">Pune-first cricket improvement</div>
              </div>
            </Link>
          </div>
          <ResetButton />
        </header>
        {showIntro ? (
          <section className="hero-card">
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>{title}</span>
            </div>
            <h1>{subtitle}</h1>
            <p className="hero-copy">Book a practice slot, capture movement, and turn every session into a smarter practice plan.</p>
          </section>
        ) : null}
        {children}
      </div>
    </div>
  );
}

function ResetButton() {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <button
      className="ghost-btn"
      onClick={async () => {
        clearDemo();
        if (user) {
          try {
            await signOut();
          } catch (error) {
            console.error(error);
          }
        }
        navigate("/");
      }}
    >
      <RotateCcw size={14} />
      {user ? "Sign out" : "Reset demo"}
    </button>
  );
}

function AuthNotice() {
  if (hasSupabaseConfig()) return null;
  return (
    <div className="analysis-disclaimer">
      Supabase env vars are missing. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable auth and persistence.
    </div>
  );
}

function AuthShell({
  title,
  subtitle,
  children,
  footer
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <Shell title={title} subtitle={subtitle} showIntro={false}>
      <div className="auth-grid">
        <section className="card auth-panel analysis-glass-panel">
          <div className="eyebrow">
            <Sparkles size={14} />
            <span>CricMotion account</span>
          </div>
          <h1>{subtitle}</h1>
          <p>Use email and password to keep your bookings, clips, and analysis tied to your Supabase profile.</p>
          <div className="pill-row">
            <span className="pill">Supabase Auth</span>
            <span className="pill">Private uploads</span>
            <span className="pill">Persistent history</span>
          </div>
        </section>
        <section className="card auth-form-card analysis-glass-panel">
          <AuthNotice />
          {children}
          {footer ? <div className="auth-footer">{footer}</div> : null}
        </section>
      </div>
    </Shell>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && !loading) {
      navigate("/onboarding", { replace: true });
    }
  }, [loading, navigate, user]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signInWithPassword(email, password);
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your cricket improvement journey."
      footer={
        <button className="glass-btn glass-btn-soft full" onClick={() => navigate("/signup")}>
          Create a new account
        </button>
      }
    >
      <form className="auth-form" onSubmit={submit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error ? <div className="status error">{error}</div> : null}
        <button className="glass-btn glass-btn-primary full" type="submit" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}

function SignupPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && !loading) {
      navigate("/onboarding", { replace: true });
    }
  }, [loading, navigate, user]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await signUpWithPassword(email, password, fullName);
      if (!result.session) {
        setError("Account created. Please confirm your email if required, then sign in.");
        return;
      }
      const signedInUser = result.user;
      if (signedInUser) {
        await upsertProfile(signedInUser.id, {
          fullName,
          email,
          city: "Pune",
          whatsappOptIn: true
        });
      }
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Set up your CricMotion profile in under a minute."
      footer={
        <button className="glass-btn glass-btn-soft full" onClick={() => navigate("/login")}>
          I already have an account
        </button>
      }
    >
      <form className="auth-form" onSubmit={submit}>
        <label>
          Full name
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </label>
        {error ? <div className="status error">{error}</div> : null}
        <button className="glass-btn glass-btn-primary full" type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

function useVenuesData() {
  const [venuesData, setVenuesData] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!hasSupabaseConfig()) {
        setError("Supabase is not configured.");
        setLoading(false);
        return;
      }
      try {
        const result = await fetchVenues();
        if (!active) return;
        setVenuesData(result.venues);
        setFallback(result.fallback);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load venues");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  return { venuesData, loading, fallback, error };
}

function useMyProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const row = await fetchMyProfile(user.id);
        if (!active) return;
        if (row) {
          setProfile({
            name: row.full_name || user.user_metadata?.full_name || user.email || "Player",
            role: (row.role as Role) ?? "Batter",
            skillLevel: (row.skill_level as Skill) ?? "Intermediate",
            dominantFormat: (row.preferred_format as Format) ?? "T20",
            trainingGoal: row.training_goal ?? "Improve consistency"
          });
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  return { profile, loading, error };
}

function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { venuesData, loading: venuesLoading, fallback: venuesFallback, error: venuesError } = useVenuesData();
  const [locality, setLocality] = useState<(typeof puneLocalities)[number]>("Baner");
  const [practiceType, setPracticeType] = useState("Batting technique");
  const [slot, setSlot] = useState("Today, 7:00 PM");
  const featuredVenues = venuesData.slice(0, 3);
  const startRoute = user ? "/onboarding" : "/signup";
  const reportRoute = user ? "/analysis?type=batting" : "/login";
  const continueRoute = user ? "/venues" : "/login";

  return (
    <Shell title="Premium cricket booking and analysis" subtitle="Book a practice slot. Leave with a clear improvement plan." showIntro={false}>
      <div className="stack landing-page">
        <section className="landing-topbar card landing-nav-bar">
            <div className="landing-brand-wrap">
              <div className="brand-mark">
                <Waves size={16} />
              </div>
              <div>
                <div className="brand-name">CricMotion</div>
              <div className="brand-sub">Cricket practice that turns into coaching</div>
              </div>
            </div>
          <div className="landing-nav">
            <button className="landing-pill active" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth", block: "start" })}>How it works</button>
            <button className="landing-pill" onClick={() => navigate("/venues")}>Venues</button>
            <button className="landing-pill" onClick={() => navigate("/analysis?type=batting")}>AI Report</button>
            {user ? <button className="landing-pill" onClick={() => navigate("/progress")}>Progress</button> : null}
          </div>
          <div className="landing-cta-group">
            {user ? (
              <button className="ghost-btn" onClick={() => navigate(continueRoute)}>Continue</button>
            ) : (
              <button className="ghost-btn" onClick={() => navigate("/login")}>Sign in</button>
            )}
            <button className="primary-btn" onClick={() => navigate(startRoute)}>Start My Practice Analysis</button>
          </div>
        </section>

        <section className="landing-hero-shell landing-hero-premium">
          <div className="landing-left">
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>Practice first, insight built in</span>
            </div>
            <h1>Turn every cricket net session into a clear improvement plan.</h1>
            <p className="landing-lead">
              Book a cricket practice space, upload your batting, bowling, or fielding clip, and get motion-based feedback with drills that make the next session better.
            </p>
            <div className="landing-action-row">
              <button className="primary-btn" onClick={() => navigate(startRoute)}>
                Start My Practice Analysis
                <ArrowRight size={16} />
              </button>
              <button className="secondary-btn" onClick={() => navigate(reportRoute)}>View Sample AI Report</button>
            </div>
            <div className="landing-trust-strip">
              <span>Private clip by default</span>
              <span>WhatsApp confirmation</span>
              <span>UPI-ready</span>
              <span>Coach review available</span>
            </div>
            <div className="landing-stat-row">
              <div className="landing-stat">
                <span>Focus</span>
                <strong>Practice loop</strong>
              </div>
              <div className="landing-stat">
                <span>AI insight</span>
                <strong>Motion feedback</strong>
              </div>
              <div className="landing-stat">
                <span>Market</span>
                <strong>India-first</strong>
              </div>
            </div>
          </div>

          <div className="landing-right landing-hero-panel">
            <div className="card landing-report-card">
              <div className="landing-report-media">
                <img src="/hero-cricket-pitch-realistic.png" alt="Realistic cricket pitch and stadium at dusk" />
                <div className="landing-sim-sky" />
                <div className="landing-sim-lights left" />
                <div className="landing-sim-lights right" />
                <div className="landing-sim-scoreboard">Pune practice view · ready for video analysis</div>
                <div className="landing-sim-boundary" />
                <div className="landing-sim-pitch" />
                <div className="landing-sim-stumps front" />
                <div className="landing-sim-stumps back" />
                <div className="landing-sim-crease front" />
                <div className="landing-sim-crease back" />
                <div className="landing-sim-mark mark-a" />
                <div className="landing-sim-mark mark-b" />
                <div className="landing-sim-mark mark-c" />
                <div className="landing-report-glow" />
              </div>
              <div className="landing-report-overlay">
                <div className="landing-report-top">
                  <span className="landing-badge">AI Report Preview</span>
                  <span className="landing-score-pill">74/100</span>
                </div>
                <div className="landing-report-body">
                  <div className="landing-report-title">Front-foot drive</div>
                  <p>Three clear corrections, one simple next-step drill plan.</p>
                  <div className="landing-report-list">
                    <span>Foot alignment</span>
                    <span>Head position</span>
                    <span>Weight transfer</span>
                  </div>
                  <div className="landing-report-drills">
                    <strong>Recommended drills</strong>
                    <div>Shadow drive · Cone alignment · Drop-ball timing</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="landing-mini-grid">
              <div className="mini-lens card">
                <img src="/stadium-crowd-2.jpeg" alt="Cricket stadium crowd" />
                <span>Match energy</span>
              </div>
              <div className="mini-lens card">
                <img src="/box-cricket-night-1.jpeg" alt="Box cricket turf at night" />
                <span>AI-ready nets</span>
              </div>
              <div className="mini-lens card">
                <img src="/equipment-stumps-1.jpeg" alt="Cricket stumps and pitch" />
                <span>Match-ready gear</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card booking-strip">
          <div className="booking-strip-copy">
            <div className="eyebrow">
              <MapPin size={14} />
              <span>Find the right practice slot</span>
            </div>
            <h2>Search by locality, format, and time without the usual friction.</h2>
          </div>
          <div className="booking-strip-fields">
            <label>
              Locality
              <select value={locality} onChange={(e) => setLocality(e.target.value as (typeof puneLocalities)[number])}>
                {puneLocalities.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Practice Type
              <select value={practiceType} onChange={(e) => setPracticeType(e.target.value)}>
                <option>Batting technique</option>
                <option>Bowling action</option>
                <option>Fielding drills</option>
              </select>
            </label>
            <label>
              Slot
              <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                <option>Today, 7:00 PM</option>
                <option>Tomorrow, 6:00 AM</option>
                <option>Today, 9:00 PM</option>
              </select>
            </label>
          </div>
            <button className="primary-btn booking-strip-cta" onClick={() => navigate(continueRoute)}>Find AI-ready Nets</button>
        </section>

        <section className="card loop-section" id="how-it-works">
          <div className="section-head">
            <div>
              <h2>Three-step practice loop</h2>
              <p>Book a net → Upload a 5–10 sec clip → Get drills and a plan for the next session.</p>
            </div>
          </div>
          <div className="journey">
            <JourneyStep number="1" title="Book a smart practice net" text="Pick a verified setup with side-on camera space and instant WhatsApp confirmation." cta="Book now" onClick={() => navigate(continueRoute)} />
            <JourneyStep number="2" title="Upload a short clip" text="Use a quick batting or bowling clip captured in good lighting." cta="Open practice" onClick={() => navigate(user ? "/session" : "/login")} />
            <JourneyStep number="3" title="Get your next-session plan" text="See your score, timestamped moments, and a focused drill plan." cta="View AI report" onClick={() => navigate(reportRoute)} />
          </div>
        </section>

        <section className="card featured-section">
          <div className="section-head">
            <div>
              <h2>Featured AI-ready venues in Pune</h2>
              <p>Premium practice spaces chosen for easy filming, honest feedback, and a smoother booking experience.</p>
              {venuesError ? <div className="status error">{venuesError}</div> : null}
              {venuesFallback ? <div className="analysis-disclaimer">Venue table is empty, so the app is showing built-in fallback venues right now.</div> : null}
            </div>
          </div>
          {venuesLoading ? (
            <div className="muted">Loading Pune venues...</div>
          ) : (
          <div className="featured-grid">
            {featuredVenues.map((venue) => (
              <div key={venue.id} className="card featured-venue-card">
                <div className="featured-venue-media">
                  <img src={venue.image} alt={venue.name} />
                </div>
                <div className="featured-venue-copy">
                  <div className="venue-top">
                    <div>
                      <h3>{venue.name}</h3>
                      <p><MapPin size={14} /> {venue.location}</p>
                    </div>
                    <div className="price">₹{venue.price}</div>
                  </div>
                  <div className="venue-badge-row">
                    <span className="venue-badge">{venue.bestFor}</span>
                    <span className="venue-badge">Next slot: {venue.nextSlot}</span>
                  </div>
                  <div className="venue-trust-row">
                    <span className="trust-marker strong">Verified venue</span>
                    <span className="trust-marker">WhatsApp confirmation</span>
                    <span className="trust-marker">UPI available</span>
                  </div>
                  <div className="venue-ai-tags">
                    {venue.aiReadyTags.map((tag) => (
                      <span key={tag} className="ai-ready-tag">{tag}</span>
                    ))}
                  </div>
                  <button className="glass-btn glass-btn-primary full" onClick={() => navigate(continueRoute)}>Book & Analyze Session</button>
                </div>
              </div>
            ))}
          </div>
          )}
        </section>

        <section className="card landing-explainer-strip">
          <div className="landing-explainer-media">
            <img src="/grass-sim-1.jpeg" alt="Lush cricket pitch under open sky" />
            <div className="landing-explainer-tag">Why the right venue changes the report</div>
          </div>
          <div className="landing-explainer-copy">
            <div className="eyebrow">
              <Zap size={14} />
              <span>Cleaner capture, better coaching</span>
            </div>
            <h2>A better clip starts with a venue that is easy to film in.</h2>
            <p>
              Side-on camera space, good lighting, and a private practice lane make the analysis sharper. That is why CricMotion keeps booking, capture, and coaching in one flow.
            </p>
            <div className="pill-row">
              <span className="pill">Side-on camera space</span>
              <span className="pill">Floodlights</span>
              <span className="pill">Private lane</span>
            </div>
          </div>
        </section>

        <section className="card trust-card">
          <div className="section-head">
            <div>
              <h2>Not just another booking app.</h2>
              <p>Most apps help you find where to play. CricMotion helps you understand what to improve after practice.</p>
            </div>
          </div>
          <div className="pill-row">
            {["Private video by default", "WhatsApp confirmation", "UPI-ready", "Coach review available"].map((item) => (
              <span key={item} className="pill">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="card final-cta-card">
          <div>
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>Ready to begin</span>
            </div>
            <h2>Start with one session and build a better cricket practice habit.</h2>
          </div>
          <div className="landing-cta-group">
            <button className="primary-btn" onClick={() => navigate(startRoute)}>Start My Practice Analysis</button>
            <button className="secondary-btn" onClick={() => navigate(reportRoute)}>View Sample AI Report</button>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useMyProfile();
  const [name, setName] = useState(profile?.name ?? "Arjun");
  const [role, setRole] = useState<Role>(profile?.role ?? "Batter");
  const [skillLevel, setSkillLevel] = useState<Skill>(profile?.skillLevel ?? "Intermediate");
  const [dominantFormat, setDominantFormat] = useState<Format>(profile?.dominantFormat ?? "T20");
  const [trainingGoal, setTrainingGoal] = useState(profile?.trainingGoal ?? "Improve front-foot balance and shot timing");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setRole(profile.role);
      setSkillLevel(profile.skillLevel);
      setDominantFormat(profile.dominantFormat);
      setTrainingGoal(profile.trainingGoal);
    }
  }, [profile]);

  async function submit() {
    if (!user) {
      navigate("/login");
      return;
    }
    setBusy(true);
    setError("");
    const localProfile: PlayerProfile = { name, role, skillLevel, dominantFormat, trainingGoal };
    saveProfile(localProfile);
    try {
      await upsertProfile(user.id, {
        fullName: name,
        role,
        skillLevel,
        preferredFormat: dominantFormat,
        trainingGoal,
        email: user.email ?? undefined,
        city: "Pune",
        whatsappOptIn: true
      });
      navigate("/venues");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save profile");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Quick setup" subtitle="Create your cricket profile" showBack showIntro={false}>
      <div className="page-layout page-layout-two">
        <section className="card page-hero premium-hero">
          <div className="page-hero-copy">
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>Personalize your cricket journey</span>
            </div>
            <h1>Set your profile once, then move through booking and analysis without friction.</h1>
            <p>
              We keep the inputs simple so players, parents, and coaches can get to the right venue and the right feedback fast.
            </p>
            <div className="pill-row">
              {["Batter", "Bowler", "All-rounder", "Wicketkeeper"].map((item) => (
                <span key={item} className="pill">
                  {item}
                </span>
              ))}
            </div>
            <div className="quick-strip onboarding-strip">
              <div>
                <h3>One profile powers the whole journey</h3>
                <p>We use these details to suggest the right Pune venue, the right clip type, and the right next drill.</p>
              </div>
              <div className="pill-row">
                <span className="pill">Venue matching</span>
                <span className="pill">Session planning</span>
                <span className="pill">Coach-ready report</span>
              </div>
            </div>
          </div>
          <div className="page-hero-visual">
            <img src="/stadium-sunset-1.jpeg" alt="Cricket stadium at sunset" />
            <div className="page-hero-overlay">
              <div className="page-hero-mini">
                <span>Setup time</span>
                <strong>Under 1 minute</strong>
              </div>
              <div className="page-hero-mini">
                <span>Best for</span>
                <strong>All ages</strong>
              </div>
            </div>
          </div>
        </section>

        <div className="card form-card">
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              <option>Batter</option>
              <option>Bowler</option>
              <option>All-rounder</option>
              <option>Wicketkeeper</option>
            </select>
          </label>
          <label>
            Skill level
            <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value as Skill)}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>
          <label>
            Dominant format
            <select value={dominantFormat} onChange={(e) => setDominantFormat(e.target.value as Format)}>
              <option>T20</option>
              <option>ODI</option>
              <option>Test</option>
              <option>Tennis Ball</option>
              <option>Hard Ball</option>
            </select>
          </label>
          <label>
            Training goal
            <textarea value={trainingGoal} onChange={(e) => setTrainingGoal(e.target.value)} rows={4} />
          </label>
          {error ? <div className="status error">{error}</div> : null}
          <button className="primary-btn full" disabled={busy} onClick={submit}>
            {busy ? "Saving..." : "Continue to venues"}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </Shell>
  );
}

function VenuesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useMyProfile();
  const { venuesData, loading, fallback, error } = useVenuesData();
  const [busyVenueId, setBusyVenueId] = useState<string | null>(null);
  const [pageError, setPageError] = useState("");
  const greeting = profile?.name ? `Hi ${profile.name}, choose a practice slot.` : "Choose a practice slot.";
  const featuredVenue = venuesData[0];
  const sessionType: AnalysisType = profile?.role === "Bowler" ? "bowling" : profile?.role === "Wicketkeeper" ? "fielding" : "batting";

  async function bookVenue(venue: Venue) {
    if (!user) {
      navigate("/login");
      return;
    }
    setBusyVenueId(venue.id);
    setPageError("");
    try {
      const booking = await createBooking(user.id, {
        venueId: venue.id,
        price: venue.price,
        status: "confirmed",
        paymentStatus: "unpaid"
      });
      const session = await createPracticeSession(user.id, booking.id, {
        bookingId: booking.id,
        sessionType,
        captureMethod: "manual"
      });
      saveBooking({
        venueId: venue.id,
        venueName: venue.name,
        location: venue.location,
        slot: venue.nextSlot,
        price: venue.price,
        status: "confirmed"
      });
      saveAnalysisType(sessionType);
      navigate("/session");
    } catch (err) {
      setPageError(err instanceof Error ? err.message : "Unable to book venue");
    } finally {
      setBusyVenueId(null);
    }
  }

  return (
    <Shell title="Fast booking" subtitle={greeting} showBack showIntro={false}>
      <div className="stack">
        <section className="card page-hero venue-hero">
          <div className="page-hero-copy">
            <div className="eyebrow">
              <MapPin size={14} />
              <span>Pune venue booking</span>
            </div>
            <h1>Find the right cricket net, box turf, or academy slot in a few taps.</h1>
            <p>Built for cricket practice across India, starting with Pune’s strongest training pockets. Every venue card feels premium, trustworthy, and analysis-ready.</p>
            {!user ? <div className="analysis-disclaimer">You can browse venues first. Sign in only when you are ready to book and save your session.</div> : null}
            <div className="pill-row">
              <span className="pill">Live availability</span>
              <span className="pill">Turf nets</span>
              <span className="pill">Floodlights</span>
              <span className="pill">Academy coaching</span>
            </div>
            <div className="locale-row">
              {puneLocalities.map((locality) => (
                <span key={locality} className="locale-chip">
                  {locality}
                </span>
              ))}
            </div>
          </div>
          <div className="page-hero-visual">
            <img src="/stadium-wide-1.jpg" alt="Wide cricket stadium view" />
            <div className="page-hero-overlay">
              <div className="page-hero-mini">
                <span>Booking flow</span>
                <strong>2 taps to reserve</strong>
              </div>
              <div className="page-hero-mini">
                <span>Coverage</span>
                <strong>Baner, Hinjewadi, Kharadi</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card venue-detail-strip">
          <div className="venue-detail-copy">
            <div className="eyebrow">
              <Star size={14} />
              <span>Featured Pune venue</span>
            </div>
            <h3>{featuredVenue?.name ?? "Featured venue"}</h3>
            <p>{featuredVenue ? `${featuredVenue.bestFor} • ${featuredVenue.location} • Next slot ${featuredVenue.nextSlot}` : "Loading venues..."}</p>
            <div className="venue-ai-tags">
              {(featuredVenue?.aiReadyTags ?? []).map((tag) => (
                <span key={tag} className="ai-ready-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="venue-detail-meta">
            <div className="venue-detail-price">₹{featuredVenue?.price ?? 0}</div>
            <div className="venue-trust-row">
              <span className="trust-marker strong">Verified</span>
              <span className="trust-marker">{featuredVenue?.confirmationMode ?? "WhatsApp confirmation"}</span>
              <span className="trust-marker">UPI available</span>
            </div>
            <button
              className="glass-btn glass-btn-primary"
              disabled={!featuredVenue || Boolean(busyVenueId)}
              onClick={() => featuredVenue ? void bookVenue(featuredVenue) : undefined}
            >
              {busyVenueId === featuredVenue?.id ? "Booking..." : "Book & Analyze Session"}
            </button>
          </div>
        </section>

        <div className="card quick-strip">
          <div>
            <h3>Choose a practice setup built for better analysis</h3>
            <p>Every venue is tuned for video capture, cleaner feedback, and a smoother next session.</p>
          </div>
          <button className="secondary-btn" onClick={() => navigate("/onboarding")}>
            Optional profile
          </button>
        </div>

        {error ? <div className="status error">{error}</div> : null}
        {pageError ? <div className="status error">{pageError}</div> : null}
        {loading ? <div className="muted">Loading venues...</div> : null}
        {fallback ? <div className="analysis-disclaimer">No venue rows found yet, so CricMotion is using the built-in fallback venues.</div> : null}
        {venuesData.map((venue) => (
          <div key={venue.id} className="card venue-card">
            <div className="venue-layout">
              <div className="venue-visual">
                <img src={venue.image} alt={venue.name} />
                <div className="venue-glow" />
              </div>
              <div className="venue-copy">
                <div className="venue-top">
                  <div>
                    <h3>{venue.name}</h3>
                    <p>
                      <MapPin size={14} /> {venue.location}
                    </p>
                  </div>
                  <div className="price">₹{venue.price}</div>
                </div>
                <div className="venue-badge-row">
                  <span className="venue-badge">Best for {venue.bestFor}</span>
                  <span className="venue-badge">Next slot: {venue.nextSlot}</span>
                </div>
                <div className="venue-trust-row">
                  <span className="trust-marker strong">{venue.verified ? "Verified venue" : "Unverified"}</span>
                  <span className="trust-marker">{venue.confirmationMode}</span>
                  <span className="trust-marker">UPI available</span>
                </div>
                <div className="pill-row">
                  {venue.facilities.map((item) => (
                    <span key={item} className="pill">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="venue-ai-tags">
                  {venue.aiReadyTags.map((tag) => (
                    <span key={tag} className="ai-ready-tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="venue-payment-row">
                  {venue.paymentOptions.map((item) => (
                    <span key={item} className="payment-pill">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="venue-meta">
                  <span>
                    <Star size={14} /> {venue.rating}
                  </span>
                  <span>AI-ready setup</span>
                </div>
                <button
                  className="glass-btn glass-btn-primary full"
                  disabled={Boolean(busyVenueId)}
                  onClick={() => void bookVenue(venue)}
                >
                  {busyVenueId === venue.id ? "Booking..." : "Book & Analyze Session"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function SessionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useMyProfile();
  const { venuesData } = useVenuesData();
  const [latestBooking, setLatestBooking] = useState<BookingRow | null>(null);
  const [latestSession, setLatestSession] = useState<PracticeSessionRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const [bookingRow, sessionRow] = await Promise.all([
          fetchLatestBooking(user.id),
          fetchLatestPracticeSession(user.id)
        ]);
        if (!active) return;
        setLatestBooking(bookingRow);
        setLatestSession(sessionRow);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load session details");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const uploadType: AnalysisType = profile?.role === "Bowler" ? "bowling" : profile?.role === "Wicketkeeper" ? "fielding" : "batting";

  const bookingVenue = useMemo(() => {
    if (!latestBooking) return null;
    return venuesData.find((venue) => venue.id === latestBooking.venue_id) ?? null;
  }, [latestBooking, venuesData]);

  const ensureSession = async (type: AnalysisType) => {
    if (!user) {
      navigate("/login");
      return null;
    }
    const bookingRow = latestBooking ?? (await fetchLatestBooking(user.id));
    if (!bookingRow) {
      setError("Please book a venue first.");
      navigate("/venues");
      return null;
    }
    let sessionRow = latestSession ?? (await fetchLatestPracticeSession(user.id));
    if (!sessionRow || sessionRow.booking_id !== bookingRow.id) {
      sessionRow = await createPracticeSession(user.id, bookingRow.id, {
        bookingId: bookingRow.id,
        sessionType: type,
        captureMethod: "manual"
      });
      setLatestSession(sessionRow);
    }
    return { bookingRow, sessionRow };
  };

  const analyze = async (type: AnalysisType, file?: File | null) => {
    setBusy(true);
    setError("");
    try {
      const sessionContext = await ensureSession(type);
      if (!sessionContext) return;

      const { sessionRow } = sessionContext;
      let updatedSession = sessionRow;
      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${user?.id ?? "guest"}/${sessionRow.id}/${Date.now()}-${safeName}`;
        const upload = await uploadSessionVideo(path, file);
        updatedSession = await updatePracticeSessionClip(sessionRow.id, {
          clipPath: upload.path,
          clipBucket: "session-videos",
          clipMimeType: file.type,
          captureMethod: "upload",
          capturedAt: new Date().toISOString()
        });
        setLatestSession(updatedSession);
      }

      await saveAnalysisResult(user!.id, {
        practiceSessionId: updatedSession.id,
        analysisType: type,
        data: mockAnalysisByType(type)
      });
      saveAnalysisType(type);
      navigate("/analysis?type=" + type);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save session");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell title="Your practice step" subtitle="Upload your clip, then get a clear improvement plan" showBack showIntro={false}>
      <div className="stack">
        <section className="card page-hero session-hero">
          <div className="page-hero-copy">
            <div className="eyebrow">
              <Upload size={14} />
              <span>Session capture</span>
            </div>
            <h1>Record once, then convert your net session into a clear performance plan.</h1>
            <p>
              We keep this screen calm and premium so players can upload, test the demo flow, and reach analysis with minimal clicks.
            </p>
            <div className="pill-row">
              <span className="pill">Batting angle</span>
              <span className="pill">Bowling angle</span>
              <span className="pill">Low-friction upload</span>
            </div>
          </div>
          <div className="page-hero-visual">
            <img src="/box-cricket-night-1.jpeg" alt="Floodlit box cricket ground" />
            <div className="page-hero-overlay">
              <div className="page-hero-mini">
                <span>Best capture</span>
                <strong>Side-on batting</strong>
              </div>
              <div className="page-hero-mini">
                <span>Analysis ready</span>
                <strong>Batting / bowling</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card session-next-strip">
          <div>
            <div className="eyebrow">
              <Zap size={14} />
              <span>Upload guide</span>
            </div>
            <h3>Capture a clean 5–10 second clip from the side or behind the action.</h3>
            <p>That keeps the report simple, readable, and useful for the next net session.</p>
          </div>
          <div className="pill-row">
            <span className="pill">Private by default</span>
            <span className="pill">Coach review optional</span>
            <span className="pill">Works for batting and bowling</span>
          </div>
        </section>

        <div className="card session-summary">
          <div>
            <h3>Session summary</h3>
            <p>{profile?.name ?? "Player"} • {profile?.role ?? "Batter"} • {profile?.trainingGoal ?? "Improve consistency"}</p>
          </div>
          <div className="booking-box">
            <div>
              <strong>{bookingVenue?.name ?? "Booked venue"}</strong>
              <div>{latestBooking ? bookingVenue?.location ?? "Pune" : "Pune"}</div>
            </div>
            <div className="booking-price">₹{latestBooking?.price ?? 0}</div>
          </div>
          {loading ? <div className="muted">Loading session details...</div> : null}
          {error ? <div className="status error">{error}</div> : null}
        </div>

        <div className="card">
          <SectionTitle icon={<ShieldCheck size={16} />} title="Camera guide" />
          <div className="guide-grid">
            <GuideCard title="Batting" text="Place camera side-on to the crease and capture the full body, bat swing, and follow-through." />
            <GuideCard title="Bowling" text="Place camera behind the bowling arm or side-on to capture run-up, landing, release, and follow-through." />
          </div>
        </div>

        <div className="card checklist-card">
          <SectionTitle icon={<CheckCircle2 size={16} />} title="Video quality checklist" />
          <div className="checklist-grid">
            {["Full body visible", "Good lighting", "Camera stable", "5-10 second clip", "Action visible from setup to follow-through"].map((item) => (
              <div key={item} className="checklist-item">
                <CheckCircle2 size={14} />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="privacy-note">Your video stays private unless you request coach review.</div>
        </div>

        <div className="card upload-card">
          <SectionTitle icon={<Upload size={16} />} title="Upload or demo" />
          <input
            type="file"
            accept="video/*"
            onChange={(event) => {
              if (event.currentTarget.files?.length) {
                void analyze(uploadType, event.currentTarget.files[0]);
              }
            }}
          />
          <div className="button-row">
            <button className="glass-btn glass-btn-primary" disabled={busy} onClick={() => void analyze(uploadType)}>
              <Play size={16} /> Analyze my {uploadType === "batting" ? "batting" : "bowling"} clip
            </button>
            <button className="glass-btn glass-btn-soft" disabled={busy} onClick={() => void analyze(uploadType === "batting" ? "bowling" : "batting")}>
              <Play size={16} /> Try the other action
            </button>
          </div>
          {busy ? <div className="status">AI analysis in progress...</div> : null}
        </div>
      </div>
    </Shell>
  );
}

function AnalysisPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const typeParam = new URLSearchParams(location.search).get("type");
  const type: AnalysisType = typeParam === "bowling" || typeParam === "fielding" ? typeParam : "batting";
  const analysisMap = useMemo<Record<AnalysisType, AnalysisData>>(
    () => ({
      batting: battingAnalysis,
      bowling: bowlingAnalysis,
      fielding: fieldingAnalysis
    }),
    []
  );
  const [data, setData] = useState<AnalysisData>(analysisMap[type]);
  const [analysisRow, setAnalysisRow] = useState<AnalysisResultRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);
  const analysisTabs: AnalysisType[] = ["batting", "bowling", "fielding"];

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const result = await fetchLatestAnalysis(user.id, type);
        if (!active) return;
        if (result) {
          setAnalysisRow(result);
          setData(result.raw_payload ?? analysisMap[type]);
        } else {
          setAnalysisRow(null);
          setData(analysisMap[type]);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load analysis");
        setData(analysisMap[type]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [analysisMap, type, user]);

  return (
    <Shell title="Analysis dashboard" subtitle="Your movement feedback, explained simply" showBack showIntro={false}>
      <div className="stack analysis-dashboard">
        <div className="card analysis-report-header analysis-glass-panel">
          <div className="analysis-report-headline">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} />
                <span>{typeLabel} analysis ready</span>
              </div>
              <h2>Your {typeLabel} Analysis is Ready</h2>
              <p>{data.skill} · {data.confidence} confidence · Clear notes for the next session, not generic summary screens.</p>
            </div>
            <div className="analysis-report-score">
              <span>Overall score</span>
              <strong>{analysisRow?.overall_score ?? data.score}/100</strong>
            </div>
          </div>
          <div className="analysis-report-chips">
            <span className="pill strong">{data.title}</span>
            <span className="pill">AI report</span>
            <span className="pill">Coach-ready</span>
            <span className="pill">Next session focused</span>
          </div>
          {loading ? <div className="muted">Loading saved analysis...</div> : null}
          {error ? <div className="status error">{error}</div> : null}
          {analysisRow ? <div className="analysis-disclaimer">Loaded from Supabase at {new Date(analysisRow.analyzed_at).toLocaleString()}.</div> : <div className="analysis-disclaimer">Using the built-in mock report until a saved analysis is available.</div>}
        </div>

        <div className="card analysis-switcher analysis-glass-panel">
          <div>
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>Premium AI cricket report</span>
            </div>
            <h3>{data.subtitle}</h3>
            <p>Timestamped notes, strengths, fixes, drills, and a simple next action.</p>
          </div>
          <div className="analysis-switcher-tabs">
            {analysisTabs.map((item) => (
              <button
                key={item}
                className={`glass-btn analysis-tab${item === type ? " active" : ""}`}
                onClick={() => navigate(`/analysis?type=${item}`)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="analysis-focus-grid">
          <div className="card analysis-focus-card analysis-glass-panel">
            <div className="eyebrow">
              <Trophy size={14} />
              <span>What stands out</span>
            </div>
            <h3>{data.strengths[0]}</h3>
            <p>{data.strengthLabel}</p>
          </div>
          <div className="card analysis-focus-card analysis-glass-panel">
            <div className="eyebrow">
              <Zap size={14} />
              <span>Main correction</span>
            </div>
            <h3>{data.improvements[0]}</h3>
            <p>{data.improveLabel}</p>
          </div>
          <div className="card analysis-focus-card analysis-glass-panel">
            <div className="eyebrow">
              <Medal size={14} />
              <span>Next drill</span>
            </div>
            <h3>{data.drills[0].name}</h3>
            <p>{data.drills[0].detail}</p>
          </div>
        </div>

        <div className="analysis-hero-grid">
          <div className="card analysis-hero-card analysis-glass-panel">
            <div className="analysis-banner">
              <img
                src={type === "batting" ? "/stadium-action-2.jpeg" : type === "bowling" ? "/stadium-wide-1.jpg" : "/stadium-crowd-2.jpeg"}
                alt="Cricket analysis backdrop"
              />
              <div className="analysis-banner-overlay">
                <span className="analysis-banner-tag">Match-day feel</span>
                <h3>
                  {type === "batting"
                    ? "Front-foot timing and balance"
                    : type === "bowling"
                      ? "Release rhythm and landing"
                      : "Pickup speed and clean release"}
                </h3>
              </div>
            </div>

            <div className="analysis-summary">
              <div className="score-ring">
                <div className="score-value">{data.score}</div>
                <div className="score-label">Score</div>
              </div>
              <div className="analysis-copy">
                <div className="analysis-kicker">{typeLabel} focus: {data.skill}</div>
                <h3>{data.summary}</h3>
                <p>{data.suggestion}</p>
                <div className="analysis-chip-row">
                  <span className="pill strong">{data.confidence} confidence</span>
                  <span className="pill">{data.title}</span>
                  <span className="pill">Session ready</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card analysis-side-card analysis-glass-panel">
            <div className="analysis-side-head">
              <div>
                <div className="analysis-kicker">Pulse board</div>
                <h3>Key indicators</h3>
              </div>
              <span className="analysis-side-score">{data.score}%</span>
            </div>
            <div className="analysis-metric-stack">
              {data.metrics.map((metric) => (
                <div key={metric.label} className={`analysis-metric-card tone-${metric.tone ?? "purple"}`}>
                  <div className="analysis-metric-row">
                    <strong>{metric.label}</strong>
                    <span>
                      {metric.value}
                      {metric.unit ?? "%"}
                    </span>
                  </div>
                  <div className="analysis-bar">
                    <span style={{ width: `${Math.min(metric.value, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="analysis-highlights">
              {data.highlight.map((item) => (
                <div key={item.label} className="analysis-highlight">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card analysis-table-card analysis-glass-panel">
          <div className="section-head analysis-table-head">
            <div>
              <div className="eyebrow">
                <Medal size={14} />
                <span>History as a player</span>
              </div>
              <h3>How this season is trending</h3>
            </div>
            <p>Progress snapshots are shown in a clean, table-style format so the next step feels obvious.</p>
          </div>
          <div className="analysis-table">
            <div className="analysis-table-headings">
              <span>Season</span>
              <span>Date</span>
              <span>Focus</span>
              <span>Insight</span>
            </div>
            <div className="analysis-table-body">
              {data.history.map((entry, index) => (
                <div key={`${entry.season}-${entry.date}-${index}`} className="analysis-table-row">
                  <span>{entry.season}</span>
                  <span>{entry.date}</span>
                  <span>{entry.primary}</span>
                  <span>{entry.secondary}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card analysis-chart-shell">
          <div className="section-head analysis-chart-head">
            <div>
              <div className="eyebrow">
                <Zap size={14} />
                <span>Performance charts</span>
              </div>
              <h3>Visual trend for coaches and players</h3>
            </div>
            <p>Animated charts make progress easier to read at a glance while still matching the premium dark theme.</p>
          </div>
          <div className="analysis-chart-grid">
            <TrendChart title="Improvement trend" caption="Week-on-week score movement" points={data.trend} />
            <RadarChart title="Skill profile" caption="Balanced view of the current session" metrics={data.metrics.slice(0, 6)} />
            <DistributionChart title="Skill distribution" caption="Relative strength across the session" metrics={data.metrics.slice(0, 6)} />
          </div>
        </div>

        <div className="analysis-moment-grid">
          <div className="card analysis-moment-card analysis-glass-panel">
            <div className="section-head analysis-moment-head">
              <div>
              <div className="eyebrow">
                <Clock3 size={14} />
                <span>Timestamped observations</span>
              </div>
              <h3>Key video moments</h3>
            </div>
              <p>Short, time-stamped notes help players and coaches quickly see what changed in the movement.</p>
            </div>
            <div className="analysis-moment-list">
              {data.moments.map((moment) => (
                <div key={`${moment.time}-${moment.note}`} className="analysis-moment-row">
                  <span className="analysis-moment-time">{moment.time}</span>
                  <span className="analysis-moment-note">{moment.note}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card analysis-brief-card analysis-glass-panel">
            <div className="eyebrow">
              <ShieldCheck size={14} />
              <span>Coach-style explanation</span>
            </div>
            <h3>{data.summary}</h3>
            <p>{data.suggestion}</p>
            <div className="analysis-disclaimer">
              AI feedback is for training guidance only and does not replace a certified coach or medical professional.
            </div>
          </div>
        </div>

        <div className="grid-2 analysis-insight-grid">
          <MiniList title={data.strengthLabel} items={data.strengths} icon={<Medal size={16} />} tone="good" />
          <MiniList title={data.improveLabel} items={data.improvements} icon={<Dumbbell size={16} />} tone="warn" />
        </div>

        <div className="card analysis-drills analysis-glass-panel">
          <SectionTitle icon={<Sparkles size={16} />} title="Recommended drills" />
          <div className="analysis-drill-grid">
            {data.drills.map((drill, index) => (
              <div key={drill.name} className="drill-row analysis-drill">
                <div className="analysis-drill-index">{String(index + 1).padStart(2, "0")}</div>
                <div>
                  <strong>{drill.name}</strong>
                  <div>{drill.detail}</div>
                </div>
                <ArrowRight size={16} />
              </div>
            ))}
          </div>
        </div>

        <div className="button-row analysis-actions">
          <button className="glass-btn glass-btn-primary" onClick={() => navigate("/progress")}>View progress</button>
          <button
            className="glass-btn glass-btn-soft"
            onClick={() => {
              saveCoachReviewRequested(true);
              navigate("/coach-review");
            }}
          >
            Request coach review
          </button>
        </div>
      </div>
    </Shell>
  );
}

function ProgressPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useMyProfile();
  const { venuesData } = useVenuesData();
  const [latestBooking, setLatestBooking] = useState<BookingRow | null>(null);
  const [latestSession, setLatestSession] = useState<PracticeSessionRow | null>(null);
  const [latestAnalysis, setLatestAnalysis] = useState<AnalysisResultRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const [bookingRow, sessionRow, analysisRow] = await Promise.all([
          fetchLatestBooking(user.id),
          fetchLatestPracticeSession(user.id),
          fetchLatestAnalysis(user.id)
        ]);
        if (!active) return;
        setLatestBooking(bookingRow);
        setLatestSession(sessionRow);
        setLatestAnalysis(analysisRow);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load progress");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const bookingVenue = useMemo(() => {
    if (!latestBooking) return null;
    return venuesData.find((venue) => venue.id === latestBooking.venue_id) ?? null;
  }, [latestBooking, venuesData]);

  const progressScore = latestAnalysis?.overall_score ?? 74;
  const latestSummary = latestAnalysis?.summary ?? "Baseline session created";
  const latestSuggestion = latestAnalysis?.suggestion ?? "Recommended next practice: 30-minute batting net with phone mount.";
  return (
    <Shell title="Progress dashboard" subtitle="See how each session compounds into improvement" showBack showIntro={false}>
      <div className="stack">
        <section className="card page-hero progress-hero analysis-glass-panel">
          <div className="page-hero-copy">
            <div className="eyebrow">
              <Trophy size={14} />
              <span>Performance timeline</span>
            </div>
            <h1>Track the habit loop from practice to improvement to the next session.</h1>
            <p>
              This dashboard shows your current improvement goal, last analysis score, repeated issue tracker, and the next focused session to book.
            </p>
            <div className="pill-row">
              <span className="pill">1st session</span>
              <span className="pill">Trend growth</span>
              <span className="pill">Clear next step</span>
            </div>
          </div>
            <div className="page-hero-visual">
            <img src="/stadium-aerial-2.jpeg" alt="Aerial cricket stadium" />
            <div className="page-hero-overlay">
              <div className="page-hero-mini">
                <span>Trend view</span>
                <strong>Session by session</strong>
              </div>
              <div className="page-hero-mini">
                <span>Focus</span>
                <strong>{profile?.trainingGoal ?? "Repeatability"}</strong>
              </div>
            </div>
          </div>
        </section>

        <div className="grid-2">
          <StatCard label="Sessions completed" value={latestSession ? "1" : "0"} />
          <StatCard label="Videos analyzed" value={latestAnalysis ? "1" : "0"} />
        </div>
        <div className="card analysis-glass-panel">
          <h3>Current improvement goal</h3>
          <p>{profile?.trainingGoal ?? "Keep front foot aligned towards the ball."}</p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressScore}%` }} />
          </div>
          <div className="muted">Reach 80+ balance score in your next 2 sessions.</div>
        </div>
        <div className="card analysis-glass-panel">
          <h3>Repeated issue tracker</h3>
          <div className="analysis-moment-list">
            <div className="analysis-moment-row">
              <span className="analysis-moment-time">Core</span>
              <span className="analysis-moment-note">{latestSummary}</span>
            </div>
            <div className="analysis-moment-row">
              <span className="analysis-moment-time">Next</span>
              <span className="analysis-moment-note">{latestSuggestion}</span>
            </div>
          </div>
        </div>
        <div className="card analysis-glass-panel">
          <h3>Latest session</h3>
          <p>{bookingVenue?.name ?? latestBooking?.venue_id ?? "Practice session"} • {latestBooking?.booking_date ?? "Today"}</p>
          <div className="timeline-item">
            <CheckCircle2 size={16} />
            {latestSession ? "Session saved in Supabase" : "No saved session yet"}
          </div>
          <div className="analysis-disclaimer" style={{ marginTop: 12 }}>
            {latestAnalysis ? "Latest analysis is being tracked in Supabase." : "Recommended next practice: 30-minute batting net with phone mount."}
          </div>
          {loading ? <div className="muted">Loading progress...</div> : null}
          {error ? <div className="status error">{error}</div> : null}
        </div>
        <div className="button-row">
          <button className="glass-btn glass-btn-primary" onClick={() => navigate("/venues")}>Book next session</button>
          <button className="glass-btn glass-btn-soft" onClick={() => navigate("/coach-review")}>Request coach review</button>
        </div>
      </div>
    </Shell>
  );
}

function CoachReviewPage() {
  const { user } = useAuth();
  const { profile } = useMyProfile();
  const [latestAnalysis, setLatestAnalysis] = useState<AnalysisResultRow | null>(null);
  const [done, setDone] = useState(Boolean(localStorage.getItem("cricmotion.coachReviewRequested")));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user) return;
      try {
        const result = await fetchLatestAnalysis(user.id);
        if (!active) return;
        setLatestAnalysis(result);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load latest analysis");
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const submitReview = async () => {
    if (!user) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      await createCoachReviewRequest(user.id, latestAnalysis?.id ?? null, profile?.trainingGoal ?? undefined);
      setDone(true);
      saveCoachReviewRequested(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit review request");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell title="Coach review" subtitle="Escalate to a human coach when automated feedback is not enough" showBack showIntro={false}>
      <div className="stack">
        <section className="card page-hero coach-hero analysis-glass-panel">
          <div className="page-hero-copy">
            <div className="eyebrow">
              <UserRound size={14} />
              <span>Human review</span>
            </div>
            <h1>Want a coach to verify this analysis?</h1>
            <p>
              Send your report and training clip to a cricket coach for personalized feedback.
            </p>
            <div className="pill-row">
              <span className="pill">Batting technique</span>
              <span className="pill">Bowling action</span>
              <span className="pill">Junior support</span>
            </div>
          </div>
          <div className="page-hero-visual">
            <img src="/equipment-ball-bat-2.jpeg" alt="Cricket bat and ball close up" />
            <div className="page-hero-overlay">
              <div className="page-hero-mini">
                <span>Coach review</span>
                <strong>1 session report</strong>
              </div>
              <div className="page-hero-mini">
                <span>Support style</span>
                <strong>Short, actionable notes</strong>
              </div>
            </div>
          </div>
        </section>

        {coaches.map((coach) => (
          <div key={coach.id} className="card coach-card analysis-glass-panel">
            <div className="venue-top">
              <div>
                <h3>{coach.name}</h3>
                <p>{coach.specialization}</p>
              </div>
              <div className="price">₹{coach.price}</div>
            </div>
            <p>{coach.note}</p>
            <div className="pill-row">
              <span className="pill">Best for front-foot shots</span>
              <span className="pill">Review includes notes + drills</span>
            </div>
            <div className="venue-meta">
              <span>
                <Star size={14} /> {coach.rating}
              </span>
              <span>1 session review</span>
            </div>
          </div>
        ))}
        <button
          className="glass-btn glass-btn-primary full"
          disabled={busy}
          onClick={() => void submitReview()}
        >
          {busy ? "Submitting..." : "Request review"}
        </button>
        {done ? <div className="success">Coach review request submitted.</div> : null}
        {error ? <div className="status error">{error}</div> : null}
      </div>
    </Shell>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="metric">
      <div className="metric-icon">{icon}</div>
      <div>
        <div className="metric-label">{label}</div>
        <div className="metric-value">{value}</div>
      </div>
    </div>
  );
}

function InfoCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="card info-card">
      <div className="metric-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="section-title">
      <span className="metric-icon">{icon}</span>
      <h2>{title}</h2>
    </div>
  );
}

function JourneyStep({
  number,
  title,
  text,
  cta,
  onClick
}: {
  number: string;
  title: string;
  text: string;
  cta: string;
  onClick: () => void;
}) {
  return (
    <div className="card journey-step">
      <div className="journey-number">{number}</div>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <button className="journey-link" type="button" onClick={onClick}>
        {cta}
        <ArrowRight size={14} />
      </button>
    </div>
  );
}

function GuideCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="guide-card">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function MiniList({ title, items, icon, tone }: { title: string; items: readonly string[]; icon: React.ReactNode; tone: "good" | "warn" }) {
  return (
    <div className={`card mini-list ${tone}`}>
      <SectionTitle icon={icon} title={title} />
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card stat-card analysis-glass-panel">
      <div className="metric-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  );
}

function TrendChart({
  title,
  caption,
  points
}: {
  title: string;
  caption: string;
  points: { label: string; value: number }[];
}) {
  const width = 320;
  const height = 160;
  const padding = 20;
  const max = 100;
  const min = 0;
  const stepX = (width - padding * 2) / Math.max(points.length - 1, 1);
  const yFor = (value: number) => height - padding - ((value - min) / (max - min)) * (height - padding * 2);
  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${padding + index * stepX} ${yFor(point.value)}`)
    .join(" ");
  const start = points[0]?.value ?? 0;
  const end = points[points.length - 1]?.value ?? 0;
  const delta = end - start;

  return (
      <div className="analysis-chart-card analysis-glass-panel">
      <div className="analysis-chart-copy">
        <span className="analysis-chart-badge">What changed</span>
        <strong>{title}</strong>
        <span>{caption}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="analysis-chart-svg line-chart" role="img" aria-label={title}>
        <defs>
          <linearGradient id="analysisGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6d28d9" />
            <stop offset="50%" stopColor="#f5c542" />
            <stop offset="100%" stopColor="#59e6ff" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((tick) => (
          <line key={tick} x1={padding} x2={width - padding} y1={yFor(tick)} y2={yFor(tick)} className="analysis-grid-line" />
        ))}
        <path d={path} className="analysis-line" />
        {points.map((point, index) => (
          <g key={point.label}>
            <circle cx={padding + index * stepX} cy={yFor(point.value)} r="5.5" className="analysis-point" />
            <text x={padding + index * stepX} y={height - 6} className="analysis-axis-label">
              {point.label}
            </text>
            <text x={padding + index * stepX} y={yFor(point.value) - 12} className="analysis-point-label">
              {point.value}
            </text>
          </g>
        ))}
      </svg>
      <div className="analysis-chart-footer">
        <span className="analysis-chart-foot-pill">Start {start}</span>
        <span className="analysis-chart-foot-pill">Now {end}</span>
        <span className="analysis-chart-foot-note">{delta >= 0 ? "+" : ""}{delta} from the first session</span>
      </div>
    </div>
  );
}

function RadarChart({
  title,
  caption,
  metrics
}: {
  title: string;
  caption: string;
  metrics: { label: string; value: number }[];
}) {
  const size = 320;
  const center = 160;
  const radius = 102;
  const count = Math.max(metrics.length, 3);
  const angleStep = (Math.PI * 2) / count;
  const ringLevels = [0.34, 0.62, 0.9];
  const pointFor = (value: number, index: number) => {
    const angle = -Math.PI / 2 + index * angleStep;
    const magnitude = radius * (value / 100);
    return {
      x: center + Math.cos(angle) * magnitude,
      y: center + Math.sin(angle) * magnitude
    };
  };
  const polygonPoints = metrics
    .map((metric, index) => {
      const point = pointFor(metric.value, index);
      return `${point.x},${point.y}`;
    })
    .join(" ");

  return (
      <div className="analysis-chart-card analysis-glass-panel">
      <div className="analysis-chart-copy">
        <span className="analysis-chart-badge">Skill balance</span>
        <strong>{title}</strong>
        <span>{caption}</span>
      </div>
      <svg viewBox={`0 0 ${size} ${size}`} className="analysis-chart-svg radar-chart" role="img" aria-label={title}>
        {ringLevels.map((level) => (
          <polygon
            key={level}
            points={Array.from({ length: count }, (_, index) => {
              const angle = -Math.PI / 2 + index * angleStep;
              const x = center + Math.cos(angle) * radius * level;
              const y = center + Math.sin(angle) * radius * level;
              return `${x},${y}`;
            }).join(" ")}
            className="analysis-radar-ring"
          />
        ))}
        {metrics.map((metric, index) => {
          const point = pointFor(metric.value, index);
          const axis = pointFor(100, index);
          return (
            <g key={metric.label}>
              <line x1={center} y1={center} x2={axis.x} y2={axis.y} className="analysis-radar-axis" />
              <circle cx={point.x} cy={point.y} r="4.5" className="analysis-radar-node" />
              <text x={axis.x} y={axis.y} className="analysis-radar-label">
                {metric.label}
              </text>
            </g>
          );
        })}
        <polygon points={polygonPoints} className="analysis-radar-area" />
      </svg>
      <div className="analysis-chart-footer">
        <span className="analysis-chart-foot-note">Balanced view of the current skill mix</span>
      </div>
    </div>
  );
}

function DistributionChart({
  title,
  caption,
  metrics
}: {
  title: string;
  caption: string;
  metrics: { label: string; value: number; unit?: string }[];
}) {
  return (
      <div className="analysis-chart-card analysis-glass-panel">
      <div className="analysis-chart-copy">
        <span className="analysis-chart-badge">Shot map</span>
        <strong>{title}</strong>
        <span>{caption}</span>
      </div>
      <div className="analysis-bars">
        {metrics.map((metric) => (
          <div key={metric.label} className="analysis-bar-row">
            <div className="analysis-bar-row-head">
              <span>{metric.label}</span>
              <strong>
                {metric.value}
                {metric.unit ?? "%"}
              </strong>
            </div>
            <div className="analysis-bar-track">
              <div className="analysis-bar-fill" style={{ width: `${Math.min(metric.value, 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="analysis-chart-footer">
        <span className="analysis-chart-foot-note">Prioritize the lowest bar first, then build volume next session.</span>
      </div>
    </div>
  );
}
export default App;
