/**
 * Integration contract between the museum frontend and the team's Copilot backend.
 * Field names are part of the contract: do not rename them.
 */

export type RealityStatus = "historical" | "fictional_future";

export type DepthLevel = "accessible" | "intermediate" | "expert";

export interface MediaLink {
  label: string;
  url: string;
  kind?: "video" | "article";
}

export interface Exhibit {
  exhibit_id: string;
  title: string;
  category: string;
  tags: string[];
  year: number;
  reality_status: RealityStatus;
  room_id: string;
  /** Minutes. */
  visit_duration: number;
  description: string;
  short_description: string;
  /** A URL for historical exhibits; a plain-text notice for fictional ones. */
  source: string;
  media_links?: MediaLink[];
  depth_level?: DepthLevel;
}

export interface VisitorProfile {
  query?: string;
  interests: string[];
  excluded_topics: string[];
  /** "accessible" | "intermediate" | "expert" */
  preferred_depth: string;
  /** Minutes (5–90). */
  time_budget: number;
  visited_exhibits: string[];
}

export type CopilotStatus = "allow" | "clarify" | "warn" | "refuse";

export interface CopilotRecommendation {
  exhibit_id: string;
  /** 0–1. */
  relevance_score: number;
  reasons: string[];
}

export interface ItineraryStop {
  exhibit_id: string;
  /** 1-based position in the visit. */
  order: number;
  room_id: string;
  /** Minutes. */
  visit_duration: number;
  /** Walking minutes from the previous stop. */
  transition_minutes?: number;
}

export interface AlternativeItinerary {
  itinerary: ItineraryStop[];
  total_duration: number;
  explanation: string;
}

export interface CopilotResponse {
  status: CopilotStatus;
  recommendations: CopilotRecommendation[];
  itinerary: ItineraryStop[];
  /** Trade-offs and reasoning shown to the visitor. */
  explanations: string[];
  /** Safety, factuality and uncertainty messages. */
  warnings: string[];
  /** Minutes, visits plus walking. */
  total_duration?: number;
  /** A short feasible plan offered when the constraints cannot be met. */
  alternative_itinerary?: AlternativeItinerary;
}
