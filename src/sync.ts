import LZString from "lz-string";
import { emptyState, type State } from "./types";

const HASH_PREFIX = "#d=";

// Encode state to a compressed URL hash
export function encodeState(state: State): string {
  const json = JSON.stringify(state);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${compressed}`;
}

// Decode state from URL hash, returns null if invalid
export function decodeHash(hash: string): State | null {
  if (!hash.startsWith(HASH_PREFIX)) return null;
  try {
    const compressed = hash.slice(HASH_PREFIX.length);
    const json = LZString.decompressFromEncodedURIComponent(compressed);
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (parsed?.version === 1) return parsed as State;
    return null;
  } catch {
    return null;
  }
}

// Merge incoming state into local state
export function mergeStates(local: State, incoming: State): State {
  // People: union
  const people = Array.from(new Set([...local.people, ...incoming.people]));

  // Availability: union per person
  const availability: State["availability"] = { ...local.availability };
  for (const person of incoming.people) {
    const localDates = new Set(local.availability[person] ?? []);
    const incomingDates = incoming.availability[person] ?? [];
    availability[person] = Array.from(new Set([...localDates, ...incomingDates]));
  }

  // Ideas: union by id, newer addedAt wins
  const ideasMap = new Map<string, State["ideas"][number]>();
  for (const idea of [...local.ideas, ...incoming.ideas]) {
    const existing = ideasMap.get(idea.id);
    if (!existing || idea.addedAt > existing.addedAt) {
      ideasMap.set(idea.id, idea);
    }
  }
  const ideas = Array.from(ideasMap.values());

  // Votes: per (ideaId, person) last-write-wins by votedAt
  const votes: State["votes"] = { ...local.votes };
  for (const [ideaId, personVotes] of Object.entries(incoming.votes)) {
    votes[ideaId] = votes[ideaId] ?? {};
    for (const [person, vote] of Object.entries(personVotes)) {
      const existing = votes[ideaId][person];
      if (!existing || vote.votedAt > existing.votedAt) {
        votes[ideaId][person] = vote;
      }
    }
  }

  // Confirmed: whichever is newer wins; non-null beats null
  let confirmed = local.confirmed;
  if (!confirmed && incoming.confirmed) {
    confirmed = incoming.confirmed;
  } else if (confirmed && incoming.confirmed) {
    if (incoming.confirmed.confirmedAt > confirmed.confirmedAt) {
      confirmed = incoming.confirmed;
    }
  }

  // RSVPs: per person last-write-wins
  const rsvps: State["rsvps"] = { ...local.rsvps };
  for (const [person, rsvp] of Object.entries(incoming.rsvps)) {
    const existing = rsvps[person];
    if (!existing || rsvp.updatedAt > existing.updatedAt) {
      rsvps[person] = rsvp;
    }
  }

  return { ...emptyState, version: 1, people, availability, ideas, votes, confirmed, rsvps };
}

// Read hash from current URL
export function readUrlHash(): State | null {
  return decodeHash(window.location.hash);
}

// Clear the hash from URL without reload
export function clearUrlHash() {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
