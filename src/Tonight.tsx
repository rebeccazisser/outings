import { useEffect, useState } from "react";
import { useAppState } from "./state";
import type { Idea, Reservation } from "./types";

export function Tonight() {
  const { state, dispatch, me } = useAppState();
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!state.confirmed) {
    return (
      <section className="mt-10">
        <Eyebrow>The Plan</Eyebrow>
        <h2
          className="text-5xl sm:text-6xl mb-5 leading-[1.02]"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            letterSpacing: "-0.025em",
          }}
        >
          What's the move?
        </h2>
        <p className="text-base leading-relaxed max-w-md mb-10" style={{ color: "var(--color-muted)" }}>
          Once someone locks in a reservation, it shows up here with a countdown and RSVPs.
        </p>
        <button
          onClick={() => setConfirming(true)}
          className="px-6 py-3 text-sm uppercase tracking-wider transition-all"
          style={{
            background: "var(--color-accent)",
            color: "var(--color-bg)",
            fontWeight: 500,
            letterSpacing: "0.1em",
          }}
        >
          Confirm a reservation
        </button>
        {confirming && (
          <ConfirmModal
            ideas={state.ideas}
            me={me}
            onClose={() => setConfirming(false)}
            onConfirm={(res) => {
              dispatch({ type: "confirm", reservation: res });
              setConfirming(false);
            }}
          />
        )}
      </section>
    );
  }

  const res = state.confirmed;
  const myRsvp = me ? state.rsvps[me]?.status ?? null : null;

  return (
    <section className="mt-10">
      <Eyebrow>The Plan</Eyebrow>
      <h2
        className="text-5xl sm:text-6xl mb-8 leading-[1.02]"
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
        }}
      >
        Let's go!
      </h2>

      {/* Main reservation card */}
      <div
        className="pl-6 sm:pl-8 mb-8"
        style={{ borderLeft: "2px solid var(--color-accent)" }}
      >
        <p
          className="text-[11px] uppercase mb-3"
          style={{ color: "var(--color-accent)", letterSpacing: "0.18em", fontWeight: 500 }}
        >
          Confirmed
        </p>
        <h3
          className="text-3xl mb-2 leading-tight"
          style={{ fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: "-0.02em" }}
        >
          {res.name}
        </h3>
        <p className="text-lg mb-1" style={{ fontFamily: "var(--font-serif)" }}>
          {formatDateTime(res.dateTime)}
        </p>
        {res.details && (
          <p className="text-sm mt-2" style={{ color: "var(--color-muted)" }}>
            {res.details}
          </p>
        )}
      </div>

      {/* Countdown */}
      {res.cancelBy && <Countdown cancelBy={res.cancelBy} />}

      {/* RSVPs */}
      <div className="mt-8">
        <p
          className="text-[11px] uppercase mb-4"
          style={{ color: "var(--color-accent)", letterSpacing: "0.18em", fontWeight: 500 }}
        >
          Who's in?
        </p>
        <div className="flex gap-3 mb-6">
          <RsvpButton
            active={myRsvp === "in"}
            onClick={() => me && dispatch({ type: "rsvp", person: me, status: "in" })}
            style="yes"
          >
            I'm in
          </RsvpButton>
          <RsvpButton
            active={myRsvp === "out"}
            onClick={() => me && dispatch({ type: "rsvp", person: me, status: "out" })}
            style="no"
          >
            I'm out
          </RsvpButton>
        </div>

        <div className="space-y-2">
          {state.people.map((person) => {
            const rsvp = state.rsvps[person]?.status ?? null;
            return (
              <div key={person} className="flex items-center justify-between">
                <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem" }}>
                  {person}
                  {person === me && (
                    <span className="ml-2 text-xs uppercase" style={{ color: "var(--color-accent)", letterSpacing: "0.1em" }}>
                      You
                    </span>
                  )}
                </span>
                <span
                  className="text-xs uppercase"
                  style={{
                    letterSpacing: "0.12em",
                    color:
                      rsvp === "in"
                        ? "var(--color-text)"
                        : rsvp === "out"
                        ? "var(--color-muted)"
                        : "var(--color-muted)",
                  }}
                >
                  {rsvp === "in" ? "In" : rsvp === "out" ? "Out" : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-10 flex gap-6">
        <button
          onClick={() => setEditing(true)}
          className="text-sm uppercase tracking-wider"
          style={{ color: "var(--color-text)", letterSpacing: "0.1em" }}
        >
          Edit
        </button>
        <button
          onClick={() => {
            if (confirm("Clear the confirmed reservation?")) {
              dispatch({ type: "clearConfirmed" });
            }
          }}
          className="text-sm uppercase tracking-wider"
          style={{ color: "var(--color-muted)", letterSpacing: "0.1em" }}
        >
          Clear
        </button>
      </div>

      {editing && (
        <ConfirmModal
          ideas={state.ideas}
          me={me}
          existing={res}
          onClose={() => setEditing(false)}
          onConfirm={(updated) => {
            dispatch({ type: "confirm", reservation: updated });
            setEditing(false);
          }}
        />
      )}
    </section>
  );
}

function Countdown({ cancelBy }: { cancelBy: string }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const deadline = new Date(cancelBy).getTime();
  const diff = deadline - now;

  if (diff <= 0) {
    return (
      <div
        className="pl-6 py-4 text-center"
        style={{ borderLeft: "2px solid var(--color-accent)" }}
      >
        <p
          className="text-sm uppercase tracking-wider"
          style={{ color: "var(--color-accent)", letterSpacing: "0.15em" }}
        >
          Cancellation deadline has passed
        </p>
      </div>
    );
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;

  const isUrgent = diff < 1000 * 60 * 60 * 24; // less than 24h

  return (
    <div
      className="pl-6 py-4"
      style={{
        borderLeft: `2px solid ${isUrgent ? "var(--color-accent)" : "var(--color-border)"}`,
      }}
    >
      <p
        className="text-[11px] uppercase mb-2"
        style={{ color: isUrgent ? "var(--color-accent)" : "var(--color-muted)", letterSpacing: "0.15em" }}
      >
        Cancel by {formatDateTime(cancelBy)}
      </p>
      <p
        className="text-3xl"
        style={{ fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: "-0.02em" }}
      >
        {days > 0
          ? `${days}d ${remHours}h ${minutes}m`
          : `${String(remHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`}
      </p>
    </div>
  );
}

function RsvpButton({
  active,
  onClick,
  style,
  children,
}: {
  active: boolean;
  onClick: () => void;
  style: "yes" | "no";
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="px-5 py-2.5 text-sm uppercase tracking-wider border transition-all"
      style={{
        borderColor: active ? "var(--color-accent)" : "var(--color-border)",
        background: active ? "var(--color-accent)" : "transparent",
        color: active
          ? "var(--color-bg)"
          : style === "no" && !active
          ? "var(--color-muted)"
          : "var(--color-muted)",
        letterSpacing: "0.1em",
        fontWeight: 500,
        opacity: style === "no" && active ? 0.6 : 1,
      }}
    >
      {children}
    </button>
  );
}

function ConfirmModal({
  ideas,
  me,
  existing,
  onClose,
  onConfirm,
}: {
  ideas: Idea[];
  me: string | null;
  existing?: Reservation;
  onClose: () => void;
  onConfirm: (res: Reservation) => void;
}) {
  const [name, setName] = useState(existing?.name ?? "");
  const [date, setDate] = useState(existing?.dateTime ? existing.dateTime.slice(0, 10) : "");
  const [time, setTime] = useState(existing?.dateTime ? existing.dateTime.slice(11, 16) : "");
  const [cancelDate, setCancelDate] = useState(existing?.cancelBy ? existing.cancelBy.slice(0, 10) : "");
  const [cancelTime, setCancelTime] = useState(existing?.cancelBy ? existing.cancelBy.slice(11, 16) : "");
  const [details, setDetails] = useState(existing?.details ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date || !me) return;
    const dateTime = time ? `${date}T${time}` : `${date}T00:00`;
    const cancelBy = cancelDate
      ? cancelTime ? `${cancelDate}T${cancelTime}` : `${cancelDate}T00:00`
      : undefined;
    onConfirm({
      ideaId: null,
      name: name.trim(),
      dateTime,
      cancelBy,
      details: details.trim() || undefined,
      confirmedBy: me,
      confirmedAt: Date.now(),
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
            style={{ fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: "-0.02em" }}
          >
            Confirm reservation
          </h2>
          <button type="button" onClick={onClose} className="text-sm uppercase tracking-wider" style={{ color: "var(--color-muted)" }}>
            Cancel
          </button>
        </div>

        <Field label="Restaurant / bar">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="Where are we going?"
            list="ideas-list"
            className="w-full bg-transparent border-b text-xl pb-2 outline-none"
            style={{ borderColor: "var(--color-border)", fontFamily: "var(--font-serif)" }}
          />
          <datalist id="ideas-list">
            {ideas.map((i) => <option key={i.id} value={i.name} />)}
          </datalist>
        </Field>

        <Field label="Date">
          <div className="flex gap-4">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 bg-transparent border-b text-base pb-2 outline-none"
              style={{ borderColor: "var(--color-border)", colorScheme: "light" }}
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Time"
              className="w-28 bg-transparent border-b text-base pb-2 outline-none"
              style={{ borderColor: "var(--color-border)", colorScheme: "light" }}
            />
          </div>
        </Field>

        <Field label="Cancel by (optional)">
          <div className="flex gap-4">
            <input
              type="date"
              value={cancelDate}
              onChange={(e) => setCancelDate(e.target.value)}
              className="flex-1 bg-transparent border-b text-base pb-2 outline-none"
              style={{ borderColor: "var(--color-border)", colorScheme: "light" }}
            />
            <input
              type="time"
              value={cancelTime}
              onChange={(e) => setCancelTime(e.target.value)}
              className="w-28 bg-transparent border-b text-base pb-2 outline-none"
              style={{ borderColor: "var(--color-border)", colorScheme: "light" }}
            />
          </div>
        </Field>

        <Field label="Details (optional)">
          <input
            type="text"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Confirmation #, address, dress code..."
            className="w-full bg-transparent border-b text-base pb-2 outline-none"
            style={{ borderColor: "var(--color-border)" }}
          />
        </Field>

        <button
          type="submit"
          disabled={!name.trim() || !date}
          className="mt-4 px-6 py-3 text-sm uppercase tracking-wider transition-all disabled:opacity-30"
          style={{
            background: "var(--color-accent)",
            color: "var(--color-bg)",
            fontWeight: 500,
            letterSpacing: "0.1em",
          }}
        >
          Lock it in
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <p
        className="text-[11px] uppercase mb-3"
        style={{ color: "var(--color-accent)", letterSpacing: "0.18em", fontWeight: 500 }}
      >
        {label}
      </p>
      {children}
    </div>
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

function formatDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
