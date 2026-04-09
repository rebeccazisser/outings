import { useMemo, useState } from "react";
import { useAppState } from "./state";
import type { Idea, TimeTag } from "./types";

const TAG_LABELS: Record<TimeTag, string> = {
  brunch: "Brunch",
  afternoon: "Afternoon",
  dinner: "Dinner",
  "late-drinks": "Late Drinks",
  other: "Other",
};

const ALL_TAGS: TimeTag[] = ["brunch", "afternoon", "dinner", "late-drinks", "other"];

export function Ideas() {
  const { state, dispatch, me } = useAppState();
  const [filter, setFilter] = useState<TimeTag | "all">("all");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Idea | null>(null);

  const filtered = useMemo(() => {
    const items =
      filter === "all"
        ? state.ideas
        : state.ideas.filter((i) => i.tags.includes(filter));
    return [...items].sort((a, b) => b.addedAt - a.addedAt);
  }, [state.ideas, filter]);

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
        The List
      </p>
      <h2
        className="text-5xl sm:text-6xl mb-3 leading-[1.02]"
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
        }}
      >
        Where to?
      </h2>
      <p
        className="text-base leading-relaxed max-w-md mb-8"
        style={{ color: "var(--color-muted)" }}
      >
        A running list of places worth trying. Add anything you've been
        meaning to check out.
      </p>

      <div className="flex flex-wrap gap-2 mb-8">
        <FilterChip
          active={filter === "all"}
          onClick={() => setFilter("all")}
        >
          All
        </FilterChip>
        {ALL_TAGS.map((t) => (
          <FilterChip
            key={t}
            active={filter === t}
            onClick={() => setFilter(t)}
          >
            {TAG_LABELS[t]}
          </FilterChip>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          message={
            filter === "all"
              ? "Nothing here yet. Add the first place."
              : "Nothing tagged that way yet."
          }
        />
      ) : (
        <ul className="space-y-6">
          {filtered.map((idea) => (
            <IdeaRow
              key={idea.id}
              idea={idea}
              onEdit={() => setEditing(idea)}
              onDelete={() => dispatch({ type: "deleteIdea", ideaId: idea.id })}
            />
          ))}
        </ul>
      )}

      <button
        onClick={() => setAdding(true)}
        className="mt-10 px-6 py-3 text-sm uppercase tracking-wider transition-all"
        style={{
          background: "var(--color-accent)",
          color: "var(--color-bg)",
          fontWeight: 500,
          letterSpacing: "0.1em",
        }}
      >
        Add an idea
      </button>

      {adding && (
        <AddIdeaModal
          me={me}
          onClose={() => setAdding(false)}
          onAdd={(idea) => {
            dispatch({ type: "addIdea", idea });
            setAdding(false);
          }}
        />
      )}
      {editing && (
        <AddIdeaModal
          me={me}
          existing={editing}
          onClose={() => setEditing(null)}
          onAdd={(idea) => {
            dispatch({ type: "editIdea", idea });
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 text-xs uppercase rounded-full border transition-colors"
      style={{
        borderColor: active ? "var(--color-accent)" : "var(--color-border)",
        background: active ? "var(--color-accent)" : "transparent",
        color: active ? "var(--color-bg)" : "var(--color-muted)",
        letterSpacing: "0.1em",
        fontWeight: 500,
      }}
    >
      {children}
    </button>
  );
}

function IdeaRow({ idea, onEdit, onDelete }: { idea: Idea; onEdit: () => void; onDelete: () => void }) {
  return (
    <li
      className="pb-6 border-b"
      style={{ borderColor: "var(--color-border)" }}
    >
      <div className="flex items-baseline justify-between gap-4 mb-1">
        <h3
          className="text-2xl leading-tight flex-1"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            letterSpacing: "-0.01em",
          }}
        >
          {idea.link ? (
            <a href={idea.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {idea.name}
            </a>
          ) : (
            idea.name
          )}
        </h3>
        <div className="flex gap-4 shrink-0">
          <button
            onClick={onEdit}
            className="text-xs uppercase tracking-wider"
            style={{ color: "var(--color-muted)", letterSpacing: "0.12em" }}
          >
            Edit
          </button>
          <button
            onClick={() => { if (confirm(`Delete "${idea.name}"?`)) onDelete(); }}
            className="text-xs uppercase tracking-wider"
            style={{ color: "var(--color-muted)", letterSpacing: "0.12em" }}
          >
            Delete
          </button>
        </div>
      </div>
      <div
        className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] uppercase mb-2"
        style={{ color: "var(--color-muted)", letterSpacing: "0.12em" }}
      >
        {idea.tags.map((t) => (
          <span key={t}>{TAG_LABELS[t]}</span>
        ))}
        {idea.neighborhood && <span>· {idea.neighborhood}</span>}
        <span>· added by {idea.addedBy}</span>
      </div>
      {idea.notes && (
        <p className="text-sm leading-relaxed" style={{ color: "var(--color-muted)" }}>
          {idea.notes}
        </p>
      )}
    </li>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="py-12 text-center text-base"
      style={{
        color: "var(--color-muted)",
        fontFamily: "var(--font-serif)",
        fontStyle: "italic",
      }}
    >
      {message}
    </div>
  );
}

function AddIdeaModal({
  me,
  existing,
  onClose,
  onAdd,
}: {
  me: string | null;
  existing?: Idea;
  onClose: () => void;
  onAdd: (idea: Idea) => void;
}) {
  const [name, setName] = useState(existing?.name ?? "");
  const [tags, setTags] = useState<TimeTag[]>(existing?.tags ?? []);
  const [neighborhood, setNeighborhood] = useState(existing?.neighborhood ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [link, setLink] = useState(existing?.link ?? "");

  const toggleTag = (t: TimeTag) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !me) return;
    onAdd({
      id: existing?.id ?? crypto.randomUUID(),
      name: trimmedName,
      tags: tags.length ? tags : ["other"],
      neighborhood: neighborhood.trim() || undefined,
      notes: notes.trim() || undefined,
      link: link.trim() || undefined,
      addedBy: existing?.addedBy ?? me,
      addedAt: existing?.addedAt ?? Date.now(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-6"
      style={{ background: "rgba(31, 26, 20, 0.4)" }}
      onClick={onClose}
    >
      <form
        onSubmit={submit}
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
            {existing ? "Edit idea" : "New idea"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm uppercase tracking-wider"
            style={{ color: "var(--color-muted)" }}
          >
            Cancel
          </button>
        </div>

        <Field label="Name">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="That tapas place on Mulberry"
            className="w-full bg-transparent border-b text-xl pb-2 outline-none"
            style={{
              borderColor: "var(--color-border)",
              fontFamily: "var(--font-serif)",
            }}
          />
        </Field>

        <Field label="Time of day">
          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map((t) => (
              <FilterChip
                key={t}
                active={tags.includes(t)}
                onClick={() => toggleTag(t)}
              >
                {TAG_LABELS[t]}
              </FilterChip>
            ))}
          </div>
        </Field>

        <Field label="Neighborhood">
          <input
            type="text"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder="Optional"
            className="w-full bg-transparent border-b text-base pb-2 outline-none"
            style={{ borderColor: "var(--color-border)" }}
          />
        </Field>

        <Field label="Link">
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://"
            className="w-full bg-transparent border-b text-base pb-2 outline-none"
            style={{ borderColor: "var(--color-border)" }}
          />
        </Field>

        <Field label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional"
            rows={3}
            className="w-full bg-transparent border-b text-base pb-2 outline-none resize-none"
            style={{ borderColor: "var(--color-border)" }}
          />
        </Field>

        <button
          type="submit"
          disabled={!name.trim()}
          className="mt-4 px-6 py-3 text-sm uppercase tracking-wider transition-all disabled:opacity-30"
          style={{
            background: "var(--color-accent)",
            color: "var(--color-bg)",
            fontWeight: 500,
            letterSpacing: "0.1em",
          }}
        >
          Save idea
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6">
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
    </div>
  );
}
