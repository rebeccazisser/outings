import { useMemo, useState } from "react";
import { useAppState } from "./state";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const GREEN_LIGHT_THRESHOLD = 3;

function isoDate(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function todayIso() {
  const t = new Date();
  return isoDate(t.getFullYear(), t.getMonth(), t.getDate());
}

export function Calendar() {
  const { state, dispatch, me } = useAppState();
  const today = new Date();
  const [offset, setOffset] = useState(0); // 0 = current month, 1 = next month

  const viewYear =
    today.getFullYear() + Math.floor((today.getMonth() + offset) / 12);
  const viewMonth = (today.getMonth() + offset) % 12;

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const todayStr = todayIso();

  // Map of date -> count of people free that day
  const overlap = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const person of state.people) {
      for (const date of state.availability[person] ?? []) {
        counts[date] = (counts[date] ?? 0) + 1;
      }
    }
    return counts;
  }, [state.availability, state.people]);

  const myDates = new Set(me ? state.availability[me] ?? [] : []);

  const cells: ({ day: number; date: string } | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, date: isoDate(viewYear, viewMonth, d) });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <section className="mt-10">
      <p
        className="text-[11px] uppercase mb-4"
        style={{
          color: "var(--color-accent)",
          letterSpacing: "0.18em",
          fontWeight: 500,
        }}
      >
        The Calendar
      </p>
      <h2
        className="text-5xl sm:text-6xl mb-3 leading-[1.02]"
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
        }}
      >
        When are we free?
      </h2>
      <p
        className="text-base leading-relaxed max-w-md mb-10"
        style={{ color: "var(--color-muted)" }}
      >
        Tap the days you're around. When {GREEN_LIGHT_THRESHOLD} or more of us
        overlap, they light up.
      </p>

      <div className="w-fit">
      <div className="flex items-baseline justify-between mb-6">
        <h3
          className="text-2xl"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            letterSpacing: "-0.01em",
          }}
        >
          {MONTH_NAMES[viewMonth]}{" "}
          <span style={{ color: "var(--color-muted)" }}>{viewYear}</span>
        </h3>
        <div className="flex gap-1">
          <ArrowButton
            disabled={offset === 0}
            onClick={() => setOffset(0)}
            label="Previous month"
          >
            ←
          </ArrowButton>
          <ArrowButton
            disabled={offset === 1}
            onClick={() => setOffset(1)}
            label="Next month"
          >
            →
          </ArrowButton>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((w, i) => (
          <div
            key={i}
            className="w-14 sm:w-16 text-center text-[11px] uppercase pb-3"
            style={{
              color: "var(--color-muted)",
              letterSpacing: "0.15em",
            }}
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} className="h-14 sm:h-16" />;
          const isPast = cell.date < todayStr;
          const isToday = cell.date === todayStr;
          const mine = myDates.has(cell.date);
          const overlapCount = overlap[cell.date] ?? 0;
          const isGreen = overlapCount >= GREEN_LIGHT_THRESHOLD;

          let bg = "transparent";
          let color = "var(--color-text)";
          let borderColor = "transparent";

          if (isPast) {
            color = "var(--color-muted)";
          } else if (isGreen) {
            bg = "var(--color-accent)";
            color = "var(--color-bg)";
          } else if (mine) {
            borderColor = "var(--color-accent)";
          }
          if (isToday && !isGreen && !mine) {
            color = "var(--color-accent)";
          }

          return (
            <button
              key={i}
              disabled={isPast || !me}
              onClick={() =>
                me &&
                dispatch({
                  type: "toggleAvailability",
                  person: me,
                  date: cell.date,
                })
              }
              className="h-14 w-14 sm:h-16 sm:w-16 flex flex-col items-center justify-center rounded-full transition-all relative disabled:cursor-default"
              style={{
                background: bg,
                color,
                border: `1px solid ${borderColor}`,
                opacity: isPast ? 0.4 : 1,
                fontFamily: "var(--font-serif)",
                fontWeight: isToday ? 600 : 500,
                fontSize: "1.25rem",
              }}
            >
              <span className="leading-none -mt-[3px]">{cell.day}</span>
              {!isGreen && overlapCount > 0 && !isPast && (
                <span
                  className="flex gap-[2px] absolute"
                  style={{ bottom: "8px" }}
                  aria-hidden
                >
                  {Array.from({ length: Math.min(overlapCount, 4) }).map((_, j) => (
                    <span
                      key={j}
                      className="block w-[3px] h-[3px] rounded-full"
                      style={{ background: "var(--color-accent)" }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      </div>
      <Legend />
    </section>
  );
}

function ArrowButton({
  children,
  onClick,
  disabled,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-9 h-9 flex items-center justify-center rounded-full transition-colors disabled:opacity-30"
      style={{
        color: "var(--color-text)",
        fontSize: "1.1rem",
      }}
    >
      {children}
    </button>
  );
}

function Legend() {
  return (
    <div
      className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs"
      style={{ color: "var(--color-muted)" }}
    >
      <LegendItem swatch={<Ring />}>You're free</LegendItem>
      <LegendItem swatch={<Dot />}>Others free</LegendItem>
      <LegendItem swatch={<Filled />}>Green light (3+)</LegendItem>
    </div>
  );
}

function LegendItem({
  swatch,
  children,
}: {
  swatch: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {swatch}
      <span>{children}</span>
    </div>
  );
}

function Ring() {
  return (
    <span
      className="block w-4 h-4 rounded-full"
      style={{ border: "1px solid var(--color-accent)" }}
    />
  );
}
function Dot() {
  return (
    <span
      className="block w-[5px] h-[5px] rounded-full"
      style={{ background: "var(--color-muted)" }}
    />
  );
}
function Filled() {
  return (
    <span
      className="block w-4 h-4 rounded-full"
      style={{ background: "var(--color-accent)" }}
    />
  );
}
