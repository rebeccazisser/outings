import { useState } from "react";
import { useAppState } from "./state";

export function Onboarding() {
  const { setMe } = useAppState();
  const [name, setName] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) setMe(trimmed);
  };

  return (
    <div className="min-h-full flex flex-col max-w-2xl mx-auto px-6 sm:px-10">
      <header className="pt-10 pb-14 flex justify-center">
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
      </header>
      <main className="flex-1 flex flex-col justify-center pb-20 -mt-10">
        <p
          className="text-[11px] uppercase mb-4"
          style={{
            color: "var(--color-accent)",
            letterSpacing: "0.18em",
            fontWeight: 500,
          }}
        >
          Welcome
        </p>
        <h2
          className="text-4xl sm:text-5xl mb-10 leading-[1.05]"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          What should we call you?
        </h2>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 max-w-md">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="Your name"
            className="flex-1 bg-transparent border-b text-2xl pb-3 outline-none transition-colors"
            style={{
              borderColor: "var(--color-border)",
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "var(--color-accent)")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "var(--color-border)")
            }
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="px-6 py-3 text-sm uppercase tracking-wider transition-all disabled:opacity-30"
            style={{
              background: "var(--color-accent)",
              color: "var(--color-bg)",
              fontWeight: 500,
              letterSpacing: "0.1em",
            }}
          >
            Continue
          </button>
        </form>
      </main>
    </div>
  );
}
