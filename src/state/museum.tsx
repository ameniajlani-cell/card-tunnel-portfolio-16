import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getExhibit } from "@/data/museum";
import { requestCopilotPlan } from "@/services/copilotApi";
import type { CopilotRecommendation, CopilotResponse, ItineraryStop, VisitorProfile } from "@/types/copilot";

/** What the visitor fills in; visited exhibits are tracked separately and merged on submit. */
export type ProfileDraft = Omit<VisitorProfile, "visited_exhibits" | "query"> & { query: string };

export const DEFAULT_DRAFT: ProfileDraft = {
  query: "",
  interests: [],
  excluded_topics: [],
  preferred_depth: "accessible",
  time_budget: 30,
};

export interface StepInfo {
  order: number;
  total: number;
  visit_duration: number;
}

export interface FocusRequest {
  year: number;
  exhibitId: string;
  nonce: number;
}

interface MuseumContextValue {
  draft: ProfileDraft;
  setDraft: (draft: ProfileDraft) => void;
  visited: string[];
  toggleVisited: (exhibitId: string) => void;
  clearVisited: () => void;

  response: CopilotResponse | null;
  loading: boolean;
  error: string | null;
  /** The time budget (minutes) sent with the current response. */
  submittedBudget: number | null;
  submit: (draft?: ProfileDraft) => Promise<void>;
  clearResponse: () => void;

  /** The itinerary shown in the gallery: the main one, or the alternative once adopted. */
  activeItinerary: ItineraryStop[];
  usingAlternative: boolean;
  adoptAlternative: () => void;
  stepOf: (exhibitId: string) => StepInfo | undefined;
  recommendationOf: (exhibitId: string) => CopilotRecommendation | undefined;

  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  openYear: number | null;
  setOpenYear: (year: number | null) => void;
  openExhibitId: string | null;
  setOpenExhibitId: (id: string | null) => void;

  tourIndex: number | null;
  startTour: () => void;
  goToStep: (index: number) => void;
  endTour: () => void;
  focusRequest: FocusRequest | null;
}

const MuseumContext = createContext<MuseumContextValue | null>(null);

export function MuseumProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ProfileDraft>(DEFAULT_DRAFT);
  const [visited, setVisited] = useState<string[]>([]);
  const [response, setResponse] = useState<CopilotResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedBudget, setSubmittedBudget] = useState<number | null>(null);
  const [usingAlternative, setUsingAlternative] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openYear, setOpenYear] = useState<number | null>(null);
  const [openExhibitId, setOpenExhibitId] = useState<string | null>(null);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  const toggleVisited = useCallback((exhibitId: string) => {
    setVisited((prev) =>
      prev.includes(exhibitId) ? prev.filter((id) => id !== exhibitId) : [...prev, exhibitId],
    );
  }, []);
  const clearVisited = useCallback(() => setVisited([]), []);

  const clearResponse = useCallback(() => {
    setResponse(null);
    setError(null);
    setUsingAlternative(false);
    setTourIndex(null);
  }, []);

  const submit = useCallback(
    async (override?: ProfileDraft) => {
      const source = override ?? draft;
      if (override) setDraft(override);
      const { query, ...rest } = source;
      const profile: VisitorProfile = {
        ...rest,
        visited_exhibits: visited,
        ...(query.trim() ? { query: query.trim() } : {}),
      };
      setLoading(true);
      setError(null);
      setUsingAlternative(false);
      setTourIndex(null);
      try {
        const next = await requestCopilotPlan(profile);
        setSubmittedBudget(profile.time_budget);
        setResponse(next);
      } catch {
        setResponse(null);
        setError("Le copilote ne répond pas pour le moment. Réessayez dans un instant.");
      } finally {
        setLoading(false);
      }
    },
    [draft, visited],
  );

  const activeItinerary = useMemo<ItineraryStop[]>(() => {
    if (!response) return [];
    const stops =
      usingAlternative && response.alternative_itinerary
        ? response.alternative_itinerary.itinerary
        : response.itinerary;
    return stops.slice().sort((a, b) => a.order - b.order);
  }, [response, usingAlternative]);

  const stepMap = useMemo(() => {
    const map = new Map<string, StepInfo>();
    activeItinerary.forEach((s, i) => {
      map.set(s.exhibit_id, { order: i + 1, total: activeItinerary.length, visit_duration: s.visit_duration });
    });
    return map;
  }, [activeItinerary]);

  const recommendationMap = useMemo(
    () => new Map((response?.recommendations ?? []).map((r) => [r.exhibit_id, r])),
    [response],
  );

  const goToStep = useCallback(
    (index: number) => {
      const stop = activeItinerary[index];
      const exhibit = stop ? getExhibit(stop.exhibit_id) : undefined;
      if (!stop || !exhibit) return;
      setTourIndex(index);
      setOpenYear(null);
      setOpenExhibitId(null);
      setFocusRequest((prev) => ({
        year: exhibit.year,
        exhibitId: exhibit.exhibit_id,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
    },
    [activeItinerary],
  );

  const startTour = useCallback(() => goToStep(0), [goToStep]);
  const endTour = useCallback(() => setTourIndex(null), []);
  const adoptAlternative = useCallback(() => {
    setUsingAlternative(true);
    setTourIndex(null);
  }, []);

  const value = useMemo<MuseumContextValue>(
    () => ({
      draft,
      setDraft,
      visited,
      toggleVisited,
      clearVisited,
      response,
      loading,
      error,
      submittedBudget,
      submit,
      clearResponse,
      activeItinerary,
      usingAlternative,
      adoptAlternative,
      stepOf: (id) => stepMap.get(id),
      recommendationOf: (id) => recommendationMap.get(id),
      drawerOpen,
      setDrawerOpen,
      openYear,
      setOpenYear,
      openExhibitId,
      setOpenExhibitId,
      tourIndex,
      startTour,
      goToStep,
      endTour,
      focusRequest,
    }),
    [
      draft,
      visited,
      toggleVisited,
      clearVisited,
      response,
      loading,
      error,
      submittedBudget,
      submit,
      clearResponse,
      activeItinerary,
      usingAlternative,
      adoptAlternative,
      stepMap,
      recommendationMap,
      drawerOpen,
      openYear,
      openExhibitId,
      tourIndex,
      startTour,
      goToStep,
      endTour,
      focusRequest,
    ],
  );

  return <MuseumContext.Provider value={value}>{children}</MuseumContext.Provider>;
}

export function useMuseum(): MuseumContextValue {
  const ctx = useContext(MuseumContext);
  if (!ctx) throw new Error("useMuseum must be used inside MuseumProvider");
  return ctx;
}

export function formatStep(step: StepInfo): string {
  return `Étape ${step.order}/${step.total} · ${step.visit_duration} min`;
}
