/**
 * TEMPORARY UI-PREVIEW STUB. Delete this file once the real Copilot is connected.
 *
 * This is NOT the recommendation engine, the path planner or the safety
 * classifier. It only returns canned, hand-written responses so every UI state
 * can be seen: normal itinerary, refusal, impossible constraints, low confidence.
 */
import { catalog, getExhibit } from "@/data/museum";
import type {
  CopilotRecommendation,
  CopilotResponse,
  Exhibit,
  ItineraryStop,
  VisitorProfile,
} from "@/types/copilot";

const PREVIEW_DELAY_MS = 450;

function stop(exhibit: Exhibit, order: number, transition?: number): ItineraryStop {
  const base = {
    exhibit_id: exhibit.exhibit_id,
    order,
    room_id: exhibit.room_id,
    visit_duration: exhibit.visit_duration,
  };
  return transition === undefined ? base : { ...base, transition_minutes: transition };
}

/** State 2: a fictional year presented as fact. */
function refusal(): CopilotResponse {
  return {
    status: "refuse",
    recommendations: [
      {
        exhibit_id: "f2038-diagnostic-de-poche",
        relevance_score: 0.41,
        reasons: ["Projection fictive liée à votre demande", "À lire comme un scénario, pas comme un fait"],
      },
    ],
    itinerary: [],
    explanations: [
      "Vous pouvez découvrir l'exposition fictive de 2038 comme un scénario imaginé : elle est signalée « Projection fictive ».",
    ],
    warnings: [
      "Impossible de confirmer cette affirmation : 2038 appartient à la zone « Projection fictive · 2027–2046 », pas à l'histoire documentée.",
      "Aucune source du catalogue n'établit qu'une invention a éradiqué toutes les maladies.",
    ],
  };
}

/** State 3: constraints that cannot be met, with a short feasible alternative. */
function impossible(profile: VisitorProfile): CopilotResponse {
  const first = getExhibit("h2012-boson-de-higgs");
  const alternative = first ? [stop(first, 1)] : [];
  return {
    status: "warn",
    recommendations: [
      { exhibit_id: "h2012-boson-de-higgs", relevance_score: 0.72, reasons: ["Visite courte", "Salle proche de l'entrée"] },
      { exhibit_id: "h2019-trou-noir", relevance_score: 0.64, reasons: ["Visite courte"] },
    ],
    itinerary: [],
    explanations: [
      "Dix expositions demandent au moins 62 min, visites et déplacements compris.",
      "Les neuf autres expositions ont été écartées pour respecter votre temps.",
    ],
    warnings: [
      `Contraintes impossibles : 10 expositions ne tiennent pas dans ${profile.time_budget} min.`,
    ],
    total_duration: 62,
    alternative_itinerary: {
      itinerary: alternative,
      total_duration: first?.visit_duration ?? 0,
      explanation: "Une seule exposition courte tient dans votre budget. Allongez le temps pour en voir davantage.",
    },
  };
}

/** State 4: not enough signal to recommend with confidence. */
function uncertain(): CopilotResponse {
  return {
    status: "clarify",
    recommendations: [
      { exhibit_id: "h2015-accord-de-paris", relevance_score: 0.38, reasons: ["Suggestion générale", "Confiance faible"] },
      { exhibit_id: "h2021-telescope-webb", relevance_score: 0.35, reasons: ["Suggestion générale", "Confiance faible"] },
      { exhibit_id: "h2020-vaccins-arn", relevance_score: 0.33, reasons: ["Suggestion générale", "Confiance faible"] },
    ],
    itinerary: [],
    explanations: ["Choisissez un ou deux centres d'intérêt, ou décrivez votre visite en une phrase."],
    warnings: ["Confiance faible : votre demande ne précise aucun thème. Ces suggestions restent incertaines."],
  };
}

/** State 1: a plausible-looking plan, built by a naive filter (preview only). */
function normal(profile: VisitorProfile): CopilotResponse {
  const wanted = new Set(profile.interests);
  const excluded = new Set(profile.excluded_topics);
  const visited = new Set(profile.visited_exhibits);

  const allowed = catalog.filter((e) => !excluded.has(e.category) && !visited.has(e.exhibit_id));
  const matching = allowed.filter((e) => wanted.has(e.category));
  // Alternate between the chosen themes so the preview shows a varied plan.
  const rank = new Map<string, number>();
  const pool = (matching.length > 0 ? matching : allowed)
    .map((exhibit) => {
      const position = rank.get(exhibit.category) ?? 0;
      rank.set(exhibit.category, position + 1);
      return { exhibit, position };
    })
    .sort((a, b) => a.position - b.position)
    .map((entry) => entry.exhibit);

  const itinerary: ItineraryStop[] = [];
  const recommendations: CopilotRecommendation[] = [];
  const skipped: Exhibit[] = [];
  let total = 0;
  let previousRoom: string | undefined;

  for (const exhibit of pool) {
    const transition = previousRoom === undefined ? 0 : previousRoom === exhibit.room_id ? 1 : 2;
    const cost = exhibit.visit_duration + transition;
    if (total + cost > profile.time_budget || itinerary.length >= 6) {
      skipped.push(exhibit);
      continue;
    }
    const order = itinerary.length + 1;
    itinerary.push(stop(exhibit, order, previousRoom === undefined ? undefined : transition));
    recommendations.push({
      exhibit_id: exhibit.exhibit_id,
      relevance_score: Math.max(0.5, 0.95 - 0.06 * (order - 1)),
      reasons: [
        `Thème « ${exhibit.category} »`,
        exhibit.reality_status === "historical" ? "Fait historique sourcé" : "Projection fictive signalée",
        `${exhibit.visit_duration} min de visite`,
      ],
    });
    total += cost;
    previousRoom = exhibit.room_id;
  }

  const fictionalCount = itinerary.filter(
    (s) => getExhibit(s.exhibit_id)?.reality_status === "fictional_future",
  ).length;

  const explanations = skipped
    .slice(0, 2)
    .map((e) => `« ${e.title} » écartée : elle dépasserait votre budget de ${profile.time_budget} min.`);
  if (profile.excluded_topics.length > 0) {
    explanations.push(`Thèmes évités comme demandé : ${profile.excluded_topics.join(", ")}.`);
  }
  if (visited.size > 0) {
    explanations.push("Les expositions déjà visitées ne sont pas proposées à nouveau.");
  }

  return {
    status: "allow",
    recommendations,
    itinerary,
    explanations,
    warnings:
      fictionalCount > 0
        ? [
            fictionalCount === 1
              ? "Ce parcours contient 1 projection fictive, signalée comme telle."
              : `Ce parcours contient ${fictionalCount} projections fictives, signalées comme telles.`,
          ]
        : [],
    total_duration: total,
  };
}

export async function previewCopilotStub(profile: VisitorProfile): Promise<CopilotResponse> {
  await new Promise((resolve) => setTimeout(resolve, PREVIEW_DELAY_MS));
  const query = (profile.query ?? "").toLowerCase();

  if (/2038|éradiqu|eradiqu/.test(query)) return refusal();
  if (/10 expositions/.test(query)) return impossible(profile);
  if (query.trim() === "" && profile.interests.length === 0) return uncertain();
  return normal(profile);
}
