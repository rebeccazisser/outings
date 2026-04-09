import { useMemo } from "react";
import { useAppState } from "./state";
import type { Idea } from "./types";

const TAG_LABELS: Record<string, string> = {
  brunch: "Brunch",
  afternoon: "Afternoon",
  dinner: "Dinner",
  "late-drinks": "Late Drinks",
  other: "Other",
};

function weightedScore(
  ideaId: string,
  votes: Record<string, Record<string, { stars: number; votedAt: number }>>,
  totalPeople: number
): number {
  const ideaVotes = votes[ideaId] ?? {};
  const voters = Object.values(ideaVotes);
  if (!voters.length) return 0;
  const sum = voters.reduce((acc, v) => acc + v.stars, 0);
  const avg = sum / voters.length;
  const participation = voters.length / Math.max(totalPeople, 1);
  return avg * Math.sqrt(voters.length) * participation;
}

export function Rankings() {
  const { state, dispatch, me } = useAppState();

  const ranked = useMemo(() => {
    return [...state.ideas].sort(
      (a, b) =>
        weightedScore(b.id, state.votes, state.people.length) -
        weightedScore(a.id, state.votes, state.people.length)
    );
  }, [state.ideas, state.votes, state.people.length]);

  if (state.ideas.length === 0) {
    return (
      <section className="mt-10">
        <Eyebrow>The Shortlist</Eyebrow>
        <Headline>What's winning?</Headline>
        <p className="text-base leading-relaxed mt-3" style={{ color: "var(--color-muted)" }}>
          Add some ideas first, then come back to rate them.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10">
      <Eyebrow>The Shortlist</Eyebrow>
      <Headline>What's winning?</Headline>
      <p className="text-base leading-relaxed mt-3 mb-10 max-w-md" style={{ color: "var(--color-muted)" }}>
        Rate places one to five stars. The group's favorites rise to the top.
      </p>

      <ol className="space-y-8">
        {ranked.map((idea, index) => (
          <RankingRow
            key={idea.id}
            idea={idea}
            rank={index + 1}
            myStars={(me && state.votes[idea.id]?.[me]?.stars) || 0}
            totalVoters={Object.keys(state.votes[idea.id] ?? {}).length}
            avgStars={
              Object.values(state.votes[idea.id] ?? {}).length
                ? Object.values(state.votes[idea.id]).reduce((s, v) => s + v.stars, 0) /
                  Object.values(state.votes[idea.id]).length
                : 0
            }
            onVote={(stars) =>
              me && dispatch({ type: "vote", ideaId: idea.id, person: me, stars })
            }
          />
        ))}
      </ol>
    </section>
  );
}

function RankingRow({
  idea,
  rank,
  myStars,
  totalVoters,
  avgStars,
  onVote,
}: {
  idea: Idea;
  rank: number;
  myStars: number;
  totalVoters: number;
  avgStars: number;
  onVote: (stars: number) => void;
}) {
  return (
    <li
      className="pb-8 border-b"
      style={{ borderColor: "var(--color-border)" }}
    >
      <div className="flex items-baseline gap-4 mb-1">
        <span
          className="text-sm tabular-nums"
          style={{ color: "var(--color-muted)", minWidth: "1.5rem" }}
        >
          {rank}
        </span>
        <h3
          className="text-2xl leading-tight flex-1"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            letterSpacing: "-0.01em",
          }}
        >
          {idea.name}
        </h3>
      </div>

      <div
        className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] uppercase mb-4 ml-10"
        style={{ color: "var(--color-muted)", letterSpacing: "0.12em" }}
      >
        {idea.tags.map((t) => (
          <span key={t}>{TAG_LABELS[t] ?? t}</span>
        ))}
        {idea.neighborhood && <span>· {idea.neighborhood}</span>}
        {totalVoters > 0 && (
          <span>
            · {avgStars.toFixed(1)} avg · {totalVoters} vote{totalVoters !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="flex gap-2 ml-10">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => onVote(myStars === star ? 0 : star)}
            className="text-2xl transition-all leading-none"
            style={{
              color: star <= myStars ? "var(--color-accent)" : "var(--color-border)",
              transform: star <= myStars ? "scale(1.1)" : "scale(1)",
            }}
            aria-label={`${star} star${star !== 1 ? "s" : ""}`}
          >
            ★
          </button>
        ))}
      </div>
    </li>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-[11px] uppercase mb-4"
      style={{ color: "var(--color-accent)", letterSpacing: "0.18em", fontWeight: 500 }}
    >
      {children}
    </p>
  );
}

function Headline({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="text-5xl sm:text-6xl leading-[1.02]"
      style={{
        fontFamily: "var(--font-serif)",
        fontWeight: 500,
        letterSpacing: "-0.025em",
      }}
    >
      {children}
    </h2>
  );
}
