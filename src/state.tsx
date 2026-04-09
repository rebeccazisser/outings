import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { emptyState, type State, type Idea, type Reservation } from "./types";
import { readUrlHash, clearUrlHash, mergeStates } from "./sync";

const STATE_KEY = "outings.state.v1";
const ME_KEY = "outings.me.v1";

type Action =
  | { type: "hydrate"; state: State }
  | { type: "addPerson"; name: string }
  | { type: "toggleAvailability"; person: string; date: string }
  | { type: "addIdea"; idea: Idea }
  | { type: "editIdea"; idea: Idea }
  | { type: "deleteIdea"; ideaId: string }
  | { type: "vote"; ideaId: string; person: string; stars: number }
  | { type: "confirm"; reservation: Reservation }
  | { type: "clearConfirmed" }
  | { type: "rsvp"; person: string; status: "in" | "out" }
  | { type: "reset" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "addPerson":
      if (state.people.includes(action.name)) return state;
      return { ...state, people: [...state.people, action.name] };
    case "toggleAvailability": {
      const current = state.availability[action.person] ?? [];
      const has = current.includes(action.date);
      const next = has
        ? current.filter((d) => d !== action.date)
        : [...current, action.date];
      return {
        ...state,
        availability: { ...state.availability, [action.person]: next },
      };
    }
    case "addIdea":
      return { ...state, ideas: [...state.ideas, action.idea] };
    case "editIdea":
      return { ...state, ideas: state.ideas.map((i) => i.id === action.idea.id ? action.idea : i) };
    case "deleteIdea":
      return { ...state, ideas: state.ideas.filter((i) => i.id !== action.ideaId) };
    case "vote": {
      const ideaVotes = state.votes[action.ideaId] ?? {};
      return {
        ...state,
        votes: {
          ...state.votes,
          [action.ideaId]: {
            ...ideaVotes,
            [action.person]: { stars: action.stars, votedAt: Date.now() },
          },
        },
      };
    }
    case "confirm":
      return { ...state, confirmed: action.reservation, rsvps: {} };
    case "clearConfirmed":
      return { ...state, confirmed: null, rsvps: {} };
    case "rsvp":
      return {
        ...state,
        rsvps: {
          ...state.rsvps,
          [action.person]: { status: action.status, updatedAt: Date.now() },
        },
      };
    case "reset":
      return emptyState;
  }
}

function loadState(): State {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw);
    if (parsed?.version === 1) return parsed;
    return emptyState;
  } catch {
    return emptyState;
  }
}

type Ctx = {
  state: State;
  dispatch: React.Dispatch<Action>;
  me: string | null;
  setMe: (name: string | null) => void;
};

const StateContext = createContext<Ctx | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const local = loadState();
    // On first load, check for a shared state in the URL hash and merge it in
    const incoming = readUrlHash();
    if (incoming) {
      clearUrlHash();
      return mergeStates(local, incoming);
    }
    return local;
  });
  const [me, setMeState] = useState<string | null>(() =>
    localStorage.getItem(ME_KEY)
  );

  // Persist state on every change.
  useEffect(() => {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  }, [state]);

  // Make sure "me" is in the people list.
  useEffect(() => {
    if (me && !state.people.includes(me)) {
      dispatch({ type: "addPerson", name: me });
    }
  }, [me, state.people]);

  const setMe = (name: string | null) => {
    if (name) {
      localStorage.setItem(ME_KEY, name);
    } else {
      localStorage.removeItem(ME_KEY);
    }
    setMeState(name);
  };

  return (
    <StateContext.Provider value={{ state, dispatch, me, setMe }}>
      {children}
    </StateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error("useAppState must be used within StateProvider");
  return ctx;
}
