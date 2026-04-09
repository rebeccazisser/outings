import { useState } from "react";
import { useAppState } from "./state";
import { encodeState, decodeHash, mergeStates } from "./sync";

export function Settings({ onClose }: { onClose: () => void }) {
  const { state, dispatch, me, setMe } = useAppState();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(me ?? "");
  const [copied, setCopied] = useState(false);
  const [importValue, setImportValue] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  const saveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== me) {
      setMe(trimmed);
    }
    setEditingName(false);
  };

  const copyShareLink = async () => {
    const url = encodeState(state);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select input
      const el = document.getElementById("share-url-input") as HTMLInputElement | null;
      el?.select();
    }
  };

  const handleImport = () => {
    setImportError(null);
    setImportSuccess(false);
    const trimmed = importValue.trim();
    if (!trimmed) return;
    // Accept either a full URL with hash or just the hash fragment
    const hashIndex = trimmed.indexOf("#");
    const hashPart = hashIndex >= 0 ? trimmed.slice(hashIndex) : `#${trimmed}`;
    const incoming = decodeHash(hashPart);
    if (!incoming) {
      setImportError("Couldn't read that link. Make sure you pasted the full share URL.");
      return;
    }
    const merged = mergeStates(state, incoming);
    dispatch({ type: "hydrate", state: merged });
    setImportValue("");
    setImportSuccess(true);
    setTimeout(() => setImportSuccess(false), 3000);
  };

  const reset = () => {
    if (
      confirm(
        "Reset everything? This wipes the calendar, ideas, votes, and your name on this device."
      )
    ) {
      dispatch({ type: "reset" });
      setMe(null);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-6"
      style={{ background: "rgba(31, 26, 20, 0.4)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-full overflow-y-auto p-8 sm:p-10 sm:rounded-lg"
        style={{ background: "var(--color-bg)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-baseline justify-between mb-8">
          <h2
            className="text-3xl"
            style={{
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            Settings
          </h2>
          <button
            onClick={onClose}
            className="text-sm uppercase tracking-wider transition-colors"
            style={{ color: "var(--color-muted)" }}
          >
            Close
          </button>
        </div>

        <Section label="Your name">
          {editingName ? (
            <div className="flex gap-3">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent border-b text-lg pb-2 outline-none"
                style={{
                  borderColor: "var(--color-accent)",
                  fontFamily: "var(--font-serif)",
                }}
              />
              <button
                onClick={saveName}
                className="text-sm uppercase tracking-wider"
                style={{ color: "var(--color-accent)" }}
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-baseline justify-between">
              <span
                className="text-lg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {me ?? "Not set"}
              </span>
              <button
                onClick={() => {
                  setNameDraft(me ?? "");
                  setEditingName(true);
                }}
                className="text-sm uppercase tracking-wider"
                style={{ color: "var(--color-muted)" }}
              >
                Edit
              </button>
            </div>
          )}
        </Section>

        <Section label="The group">
          {state.people.length === 0 ? (
            <p style={{ color: "var(--color-muted)" }}>No one yet.</p>
          ) : (
            <ul className="space-y-2">
              {state.people.map((p) => (
                <li
                  key={p}
                  className="text-lg"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {p}
                  {p === me && (
                    <span
                      className="ml-2 text-xs uppercase tracking-wider"
                      style={{ color: "var(--color-accent)" }}
                    >
                      You
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section label="Share your state">
          <p className="text-sm mb-4" style={{ color: "var(--color-muted)" }}>
            Send this link to a friend — opening it automatically merges your data into their app.
          </p>
          <div className="flex gap-3">
            <input
              id="share-url-input"
              type="text"
              readOnly
              value={encodeState(state)}
              className="flex-1 bg-transparent border-b text-xs pb-2 outline-none truncate"
              style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
              onFocus={(e) => e.target.select()}
            />
            <button
              onClick={copyShareLink}
              className="text-sm uppercase tracking-wider shrink-0"
              style={{ color: copied ? "var(--color-accent)" : "var(--color-muted)", letterSpacing: "0.1em" }}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </Section>

        <Section label="Import from link">
          <p className="text-sm mb-4" style={{ color: "var(--color-muted)" }}>
            If the link didn't auto-merge (e.g. it was stripped by a messaging app), paste it here manually.
          </p>
          <div className="flex gap-3 mb-2">
            <input
              type="text"
              value={importValue}
              onChange={(e) => { setImportValue(e.target.value); setImportError(null); setImportSuccess(false); }}
              placeholder="Paste link here"
              className="flex-1 bg-transparent border-b text-sm pb-2 outline-none"
              style={{ borderColor: "var(--color-border)" }}
              onKeyDown={(e) => { if (e.key === "Enter") handleImport(); }}
            />
            <button
              onClick={handleImport}
              className="text-sm uppercase tracking-wider shrink-0"
              style={{ color: "var(--color-accent)", letterSpacing: "0.1em" }}
            >
              Import
            </button>
          </div>
          {importError && (
            <p className="text-xs" style={{ color: "var(--color-accent)" }}>{importError}</p>
          )}
          {importSuccess && (
            <p className="text-xs" style={{ color: "var(--color-muted)" }}>Merged successfully.</p>
          )}
        </Section>

        <div className="mt-10 pt-6 border-t" style={{ borderColor: "var(--color-border)" }}>
          <button
            onClick={reset}
            className="text-sm uppercase tracking-wider"
            style={{ color: "var(--color-accent)" }}
          >
            Reset everything
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <p
        className="text-[11px] uppercase mb-3"
        style={{
          color: "var(--color-accent)",
          letterSpacing: "0.18em",
          fontWeight: 500,
        }}
      >
        {label}
      </p>
      {children}
    </section>
  );
}
