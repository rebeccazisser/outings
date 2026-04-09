import { useState } from "react";
import { StateProvider, useAppState } from "./state";
import { Onboarding } from "./Onboarding";
import { Settings } from "./Settings";
import { Calendar } from "./Calendar";
import { Ideas } from "./Ideas";
import { Rankings } from "./Rankings";
import { Tonight } from "./Tonight";

type Tab = "calendar" | "ideas" | "rankings" | "tonight";

const TABS: { id: Tab; label: string }[] = [
  { id: "calendar", label: "Calendar" },
  { id: "ideas", label: "Ideas" },
  { id: "rankings", label: "Rankings" },
  { id: "tonight", label: "The Plan" },
];

export default function App() {
  return (
    <StateProvider>
      <AppInner />
    </StateProvider>
  );
}

function AppInner() {
  const { me } = useAppState();
  const [tab, setTab] = useState<Tab>("calendar");
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!me) return <Onboarding />;

  return (
    <div className="min-h-full flex flex-col max-w-2xl mx-auto">
      <Header active={tab} onChange={setTab} />
      <main className="flex-1 px-6 sm:px-10 pb-20 pt-4">
        {tab === "calendar" && <CalendarView />}
        {tab === "ideas" && <IdeasView />}
        {tab === "rankings" && <RankingsView />}
        {tab === "tonight" && <TonightView />}
      </main>
      <footer
        className="px-6 sm:px-10 py-6 text-xs tracking-wide"
        style={{ color: "var(--color-muted)" }}
      >
        <button
          onClick={() => setSettingsOpen(true)}
          className="hover:text-[var(--color-text)] transition-colors uppercase"
        >
          Settings
        </button>
      </footer>
      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

function Header({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <header
      className="px-6 sm:px-10 pt-10 pb-0 border-b"
      style={{ borderColor: "var(--color-border)" }}
    >
      <div className="flex justify-center mb-12">
        <h1
          className="text-2xl tracking-wide px-4 py-1"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            borderLeft: "2px solid var(--color-accent)",
            borderRight: "2px solid var(--color-accent)",
          }}
        >
          Outings
        </h1>
      </div>
      <nav className="flex gap-6 sm:gap-8 text-sm -mb-px">
        {TABS.map((t) => {
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className="pb-3 transition-colors relative"
              style={{
                color: isActive ? "var(--color-text)" : "var(--color-muted)",
                fontWeight: isActive ? 500 : 400,
              }}
            >
              {t.label}
              {isActive && (
                <span
                  className="absolute left-0 right-0 -bottom-px block h-[2px] rounded-full"
                  style={{ background: "var(--color-accent)" }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

function Placeholder({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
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
        {eyebrow}
      </p>
      <h2
        className="text-5xl sm:text-6xl mb-5 leading-[1.02]"
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
        }}
      >
        {title}
      </h2>
      <p
        className="text-lg leading-relaxed max-w-md"
        style={{ color: "var(--color-muted)" }}
      >
        {body}
      </p>
    </section>
  );
}

function CalendarView() {
  return <Calendar />;
}

function IdeasView() {
  return <Ideas />;
}

function RankingsView() {
  return <Rankings />;
}

function TonightView() {
  return <Tonight />;
}
