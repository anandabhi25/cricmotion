export type Role = "Batter" | "Bowler" | "All-rounder" | "Wicketkeeper";
export type Skill = "Beginner" | "Intermediate" | "Advanced";
export type Format = "T20" | "ODI" | "Test" | "Tennis Ball" | "Hard Ball";
export type AnalysisType = "batting" | "bowling" | "fielding";

export type AnalysisMetric = {
  label: string;
  value: number;
  unit?: string;
  tone?: "purple" | "gold" | "green" | "cyan" | "magenta" | "orange";
};

export type AnalysisStat = {
  season: string;
  date: string;
  primary: string;
  secondary: string;
};

export type AnalysisData = {
  type: AnalysisType;
  title: string;
  subtitle: string;
  skill: string;
  score: number;
  confidence: string;
  summary: string;
  suggestion: string;
  strengthLabel: string;
  improveLabel: string;
  strengths: string[];
  improvements: string[];
  drills: {
    name: string;
    detail: string;
  }[];
  trend: {
    label: string;
    value: number;
  }[];
  metrics: AnalysisMetric[];
  history: AnalysisStat[];
  highlight: {
    label: string;
    value: string;
  }[];
  moments: {
    time: string;
    note: string;
  }[];
};

export const puneLocalities = [
  "Baner",
  "Hinjewadi",
  "Kharadi",
  "Wakad",
  "Kothrud",
  "Viman Nagar",
  "Hadapsar"
] as const;

export const venues = [
  {
    id: "venue_1",
    name: "PowerPlay Cricket Nets",
    location: "Baner, Pune",
    price: 750,
    facilities: ["Turf Nets", "Bowling Machine", "Phone Mount"],
    aiReadyTags: ["Phone Mount", "Side-on Camera Space", "Good Lighting"],
    bestFor: "Batting technique analysis",
    paymentOptions: ["UPI", "Pay at Venue"],
    confirmationMode: "WhatsApp confirmation",
    verified: true,
    nextSlot: "Today, 7:00 PM",
    rating: 4.8,
    image: "/stadium-action-2.jpeg"
  },
  {
    id: "venue_2",
    name: "Elite Cricket Academy",
    location: "Hinjewadi, Pune",
    price: 1100,
    facilities: ["Coach Available", "Indoor Nets", "Video Setup"],
    aiReadyTags: ["Indoor Lighting", "Coach Available", "Video Setup"],
    bestFor: "Bowling action review",
    paymentOptions: ["UPI", "Pay at Venue"],
    confirmationMode: "WhatsApp confirmation",
    verified: true,
    nextSlot: "Tomorrow, 6:00 AM",
    rating: 4.9,
    image: "/stadium-stadium-1.jpeg"
  },
  {
    id: "venue_3",
    name: "StrikeZone Practice Arena",
    location: "Kharadi, Pune",
    price: 650,
    facilities: ["Floodlights", "Open Nets", "Group Practice"],
    aiReadyTags: ["Floodlights", "Open Net Camera Space", "Good Lighting"],
    bestFor: "Practice session analysis",
    paymentOptions: ["UPI", "Pay at Venue"],
    confirmationMode: "WhatsApp confirmation",
    verified: true,
    nextSlot: "Today, 9:00 PM",
    rating: 4.6,
    image: "/stadium-aerial.jpeg"
  }
] as const;

export const battingAnalysis: AnalysisData = {
  type: "batting",
  title: "Batting dashboard",
  subtitle: "Measure shot quality, timing, and contact outcome",
  skill: "Shot control",
  score: 74,
  confidence: "Medium",
  summary: "Your front-foot drive looks stable, but the bat path and landing angle can become cleaner.",
  suggestion:
    "Keep the front foot straighter, stay taller through contact, and aim to finish with more middle-of-bat contact.",
  strengthLabel: "What you did well",
  improveLabel: "What to fix before your next net session",
  strengths: [
    "Balanced setup before delivery",
    "Head stays still until the stride begins",
    "Clean follow-through after contact"
  ],
  improvements: [
    "Front foot is landing slightly across the body",
    "Head drifts over the front knee during contact",
    "Weight transfer is arriving late"
  ],
  metrics: [
    { label: "Force", value: 82, tone: "purple" },
    { label: "Power", value: 79, tone: "gold" },
    { label: "Technique", value: 71, tone: "cyan" },
    { label: "Middled", value: 64, tone: "green" },
    { label: "Edged", value: 12, unit: "%", tone: "orange" },
    { label: "Timing", value: 68, tone: "magenta" }
  ],
  history: [
    { season: "2024", date: "07/01/2024", primary: "Power session", secondary: "Shot quality 74%" },
    { season: "2024", date: "06/12/2024", primary: "Net practice", secondary: "Middled contact improved" },
    { season: "2023", date: "11/28/2023", primary: "Technique review", secondary: "Edge count reduced" },
    { season: "2023", date: "08/14/2023", primary: "Baseline recording", secondary: "Front-foot angle off" }
  ],
  highlight: [
    { label: "Middled", value: "64%" },
    { label: "Edged", value: "12%" },
    { label: "On timing", value: "68%" },
    { label: "Boundary shots", value: "7" }
  ],
  moments: [
    { time: "0:03", note: "Front foot crosses the body" },
    { time: "0:05", note: "Head drifts over the front knee" },
    { time: "0:06", note: "Follow-through recovers well" }
  ],
  drills: [
    { name: "Shadow drive drill", detail: "3 sets of 20 slow repetitions" },
    { name: "Cone alignment drill", detail: "15 minutes focusing on foot direction" },
    { name: "Drop-ball timing drill", detail: "20 controlled front-foot drives" }
  ],
  trend: [
    { label: "Week 1", value: 58 },
    { label: "Week 2", value: 61 },
    { label: "Week 3", value: 66 },
    { label: "Week 4", value: 70 },
    { label: "Week 5", value: 74 }
  ]
} as const;

export const bowlingAnalysis: AnalysisData = {
  type: "bowling",
  title: "Bowling dashboard",
  subtitle: "Track pace, accuracy, line, and pressure created",
  skill: "Release control",
  score: 69,
  confidence: "Medium",
  summary: "Your run-up rhythm is solid, but the landing and release line can become more repeatable.",
  suggestion:
    "Focus on a firmer front-leg brace, hit a more consistent line, and use the crease to keep batters guessing.",
  strengthLabel: "What you did well",
  improveLabel: "What to fix before your next net session",
  strengths: [
    "Strong run-up rhythm",
    "Good arm speed through release",
    "Balanced follow-through"
  ],
  improvements: [
    "Front foot collapses slightly at landing",
    "Release point is inconsistent",
    "Chest falls away toward the off side"
  ],
  metrics: [
    { label: "Accuracy", value: 73, tone: "green" },
    { label: "Pace", value: 78, tone: "purple" },
    { label: "Line", value: 67, tone: "cyan" },
    { label: "Beaten", value: 14, unit: "%", tone: "orange" },
    { label: "Dot balls", value: 46, unit: "%", tone: "gold" },
    { label: "Release", value: 71, tone: "magenta" }
  ],
  history: [
    { season: "2024", date: "07/02/2024", primary: "Match spell", secondary: "Dot balls 46%" },
    { season: "2024", date: "06/18/2024", primary: "Speed session", secondary: "Pace increased" },
    { season: "2023", date: "12/01/2023", primary: "Line drill block", secondary: "Accuracy up" },
    { season: "2023", date: "08/09/2023", primary: "Baseline recording", secondary: "Landing inconsistent" }
  ],
  highlight: [
    { label: "Accuracy", value: "73%" },
    { label: "Pace", value: "78" },
    { label: "Dot balls", value: "46%" },
    { label: "Beaten", value: "14%" }
  ],
  moments: [
    { time: "0:02", note: "Run-up rhythm is stable" },
    { time: "0:04", note: "Front foot collapses slightly at landing" },
    { time: "0:05", note: "Release point varies across deliveries" }
  ],
  drills: [
    { name: "Front-leg bracing drill", detail: "3 sets of 10 controlled landings" },
    { name: "Target release drill", detail: "20 balls at one target zone" },
    { name: "Run-up rhythm marker drill", detail: "15 minutes with stride markers" }
  ],
  trend: [
    { label: "Week 1", value: 54 },
    { label: "Week 2", value: 58 },
    { label: "Week 3", value: 63 },
    { label: "Week 4", value: 66 },
    { label: "Week 5", value: 69 }
  ]
} as const;

export const fieldingAnalysis: AnalysisData = {
  type: "fielding",
  title: "Fielding dashboard",
  subtitle: "Measure pickup speed, throw quality, and clean execution",
  skill: "Pickup speed",
  score: 77,
  confidence: "High",
  summary: "Your pickup is quick and the throw looks sharp, but misses and under-arm recovery can be tightened.",
  suggestion:
    "Stay lower on pickup, shorten the release time, and track the ball into the hands before the first step.",
  strengthLabel: "What you did well",
  improveLabel: "What to fix before your next net session",
  strengths: [
    "Quick first movement to the ball",
    "Throw mechanics are compact",
    "Good recovery after the pick-up"
  ],
  improvements: [
    "Pickup loses consistency under pressure",
    "Throw release can be quicker",
    "A few simple stops are turning into misses"
  ],
  metrics: [
    { label: "Throw", value: 84, tone: "purple" },
    { label: "Pickup", value: 81, tone: "green" },
    { label: "Reaction", value: 76, tone: "cyan" },
    { label: "Misses", value: 9, unit: "%", tone: "orange" },
    { label: "Direct hits", value: 6, unit: "%", tone: "gold" },
    { label: "Catches", value: 88, tone: "magenta" }
  ],
  history: [
    { season: "2024", date: "07/04/2024", primary: "Ground fielding", secondary: "Misses down to 9%" },
    { season: "2024", date: "06/22/2024", primary: "Throwing drills", secondary: "Direct hits improving" },
    { season: "2023", date: "12/03/2023", primary: "Slip-catching", secondary: "Hands softer" },
    { season: "2023", date: "08/12/2023", primary: "Baseline fielding", secondary: "Pickup under pressure" }
  ],
  highlight: [
    { label: "Throw", value: "84" },
    { label: "Pickup", value: "81" },
    { label: "Misses", value: "9%" },
    { label: "Catches", value: "88%" }
  ],
  moments: [
    { time: "0:02", note: "First step is quick to the ball" },
    { time: "0:04", note: "Pickup stays compact and low" },
    { time: "0:06", note: "Throw release is clean but can be faster" }
  ],
  drills: [
    { name: "Pickup and throw drill", detail: "5 sets of 12 fast pickups" },
    { name: "Hit the stump drill", detail: "20 throws to a single target" },
    { name: "Reaction circle drill", detail: "15 minutes of short first-step reactions" }
  ],
  trend: [
    { label: "Week 1", value: 60 },
    { label: "Week 2", value: 64 },
    { label: "Week 3", value: 68 },
    { label: "Week 4", value: 73 },
    { label: "Week 5", value: 77 }
  ]
} as const;

export const coaches = [
  {
    id: "coach_1",
    name: "Rajiv Menon",
    specialization: "Batting Technique",
    rating: 4.9,
    price: 499,
    note: "Former academy batting coach"
  },
  {
    id: "coach_2",
    name: "Imran Shaikh",
    specialization: "Fast Bowling Action",
    rating: 4.8,
    price: 599,
    note: "Specialist in run-up and release mechanics"
  },
  {
    id: "coach_3",
    name: "Meera Iyer",
    specialization: "Junior Player Development",
    rating: 4.7,
    price: 399,
    note: "Focuses on fundamentals and confidence"
  }
] as const;

export const STORAGE_KEYS = {
  profile: "cricmotion.profile",
  booking: "cricmotion.booking",
  analysisType: "cricmotion.analysisType",
  coachReviewRequested: "cricmotion.coachReviewRequested"
} as const;

export type PlayerProfile = {
  name: string;
  role: Role;
  skillLevel: Skill;
  dominantFormat: Format;
  trainingGoal: string;
};

export type Booking = {
  venueId: string;
  venueName: string;
  location: string;
  slot: string;
  price: number;
  status: "confirmed";
};
