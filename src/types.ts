export type TimeTag = "brunch" | "afternoon" | "dinner" | "late-drinks" | "other";

export type Idea = {
  id: string;
  name: string;
  tags: TimeTag[];
  neighborhood?: string;
  notes?: string;
  link?: string;
  addedBy: string;
  addedAt: number;
};

export type Reservation = {
  ideaId: string | null;
  name: string;
  dateTime: string; // ISO
  details?: string;
  cancelBy?: string; // ISO, optional
  confirmedBy: string;
  confirmedAt: number;
};

export type State = {
  version: 1;
  people: string[];
  availability: Record<string, string[]>; // person -> ISO dates
  ideas: Idea[];
  votes: Record<string, Record<string, { stars: number; votedAt: number }>>;
  confirmed: Reservation | null;
  rsvps: Record<string, { status: "in" | "out" | null; updatedAt: number }>;
};

export const emptyState: State = {
  version: 1,
  people: [],
  availability: {},
  ideas: [],
  votes: {},
  confirmed: null,
  rsvps: {},
};
