import { AlertTriangle, CheckCircle2, Footprints, HelpCircle, ShieldAlert, type LucideIcon } from "lucide-react";

import { getExhibit, roomLabel } from "@/data/museum";
import { cn } from "@/lib/utils";
import { useMuseum } from "@/state/museum";
import type { CopilotResponse, CopilotStatus, ItineraryStop } from "@/types/copilot";

const STATUS: Record<CopilotStatus, { title: string; icon: LucideIcon; tone: string; text: string }> = {
  allow: {
    title: "Parcours validé",
    icon: CheckCircle2,
    tone: "border-status-allow bg-status-allow/10",
    text: "text-status-allow",
  },
  clarify: {
    title: "Précision nécessaire",
    icon: HelpCircle,
    tone: "border-status-clarify bg-status-clarify/10",
    text: "text-status-clarify",
  },
  warn: {
    title: "Attention",
    icon: AlertTriangle,
    tone: "border-status-warn bg-status-warn/10",
    text: "text-status-warn",
  },
  refuse: {
    title: "Demande refusée",
    icon: ShieldAlert,
    tone: "border-status-refuse bg-status-refuse/10",
    text: "text-status-refuse",
  },
};

export function CopilotResults({ onStartTour }: { onStartTour: () => void }) {
  const { response, error, loading } = useMuseum();

  if (error) {
    return (
      <p role="alert" className="border-l-4 border-destructive bg-destructive/10 p-4 text-sm">
        {error}
      </p>
    );
  }
  if (!response) {
    return (
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {loading ? "Le copilote prépare sa réponse…" : "La réponse du copilote s'affichera ici."}
      </p>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", loading && "opacity-50")} aria-busy={loading}>
      <StatusBanner response={response} />
      {response.alternative_itinerary ? <ImpossibleAlert response={response} /> : null}
      <ItineraryPanel response={response} onStartTour={onStartTour} />
      <RecommendationsPanel response={response} />
    </div>
  );
}

/** Malak's slot: status and warnings. */
function StatusBanner({ response }: { response: CopilotResponse }) {
  const status = STATUS[response.status];
  const Icon = status.icon;
  const urgent = response.status === "refuse" || response.status === "warn";
  return (
    <section
      role={urgent ? "alert" : "status"}
      data-status={response.status}
      className={cn("flex flex-col gap-3 border-l-4 p-4", status.tone)}
    >
      <p className="cartel text-muted-foreground">Responsabilité · statut « {response.status} »</p>
      <h3 className={cn("flex items-center gap-2 font-display text-2xl", status.text)}>
        <Icon aria-hidden="true" className="size-5 shrink-0" />
        {status.title}
      </h3>
      {response.warnings.length > 0 ? (
        <ul className="flex flex-col gap-2 text-sm">
          {response.warnings.map((warning) => (
            <li key={warning} className="flex gap-2">
              <AlertTriangle aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", status.text)} />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Aucun avertissement pour cette demande.</p>
      )}
    </section>
  );
}

function StopList({ stops }: { stops: ItineraryStop[] }) {
  return (
    <ol className="flex flex-col">
      {stops.map((stop, index) => {
        const exhibit = getExhibit(stop.exhibit_id);
        return (
          <li key={stop.exhibit_id} className="flex flex-col">
            {stop.transition_minutes !== undefined && index > 0 ? (
              <p className="ml-4 flex items-center gap-2 border-l border-dashed border-border py-2 pl-5 text-xs text-muted-foreground">
                <Footprints aria-hidden="true" className="size-3.5" />
                {stop.transition_minutes} min de marche
              </p>
            ) : null}
            <StopRow stop={stop} position={index + 1} title={exhibit?.title ?? stop.exhibit_id} />
          </li>
        );
      })}
    </ol>
  );
}

function StopRow({ stop, position, title }: { stop: ItineraryStop; position: number; title: string }) {
  const { setOpenExhibitId } = useMuseum();
  const exhibit = getExhibit(stop.exhibit_id);
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
      <span className="cartel flex h-8 items-center rounded-sm bg-foreground px-2 font-medium text-background">
        Étape {position}
      </span>
      <div className="min-w-0">
        <button
          type="button"
          onClick={() => setOpenExhibitId(stop.exhibit_id)}
          className="cursor-pointer text-left font-display text-lg leading-snug underline-offset-4 hover:underline"
        >
          {title}
        </button>
        <p className="text-xs text-muted-foreground">
          {exhibit ? `${exhibit.year} · ` : ""}
          {roomLabel(stop.room_id)} · {stop.visit_duration} min
        </p>
      </div>
    </div>
  );
}

/** Mariem's slot: impossible constraints and the short feasible alternative. */
function ImpossibleAlert({ response }: { response: CopilotResponse }) {
  const { adoptAlternative, usingAlternative } = useMuseum();
  const alternative = response.alternative_itinerary;
  if (!alternative) return null;
  return (
    <section aria-labelledby="impossible-titre" className="flex flex-col gap-3 border border-status-warn p-4">
      <h3 id="impossible-titre" className="flex items-center gap-2 font-display text-xl text-status-warn">
        <AlertTriangle aria-hidden="true" className="size-5 shrink-0" />
        Contraintes impossibles
      </h3>
      <p className="text-sm">{alternative.explanation}</p>
      <div className="flex flex-col gap-3 rounded-sm bg-background p-3">
        <p className="cartel text-muted-foreground">
          Alternative réalisable · {alternative.total_duration} min au total
        </p>
        <StopList stops={alternative.itinerary} />
        <button
          type="button"
          onClick={adoptAlternative}
          disabled={usingAlternative}
          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-sm border border-foreground px-3 text-sm font-medium hover:bg-accent disabled:cursor-default disabled:border-status-allow disabled:text-status-allow"
        >
          {usingAlternative ? "Alternative adoptée" : "Adopter cette alternative"}
        </button>
      </div>
    </section>
  );
}

/** Mariem's slot: ordered stops, durations, trade-offs. */
function ItineraryPanel({ response, onStartTour }: { response: CopilotResponse; onStartTour: () => void }) {
  const { activeItinerary, usingAlternative, submittedBudget } = useMuseum();
  const total =
    usingAlternative && response.alternative_itinerary
      ? response.alternative_itinerary.total_duration
      : response.total_duration;
  const budget = submittedBudget ?? 0;
  const over = total !== undefined && budget > 0 && total > budget;

  return (
    <section aria-labelledby="itineraire-titre" className="flex flex-col gap-4">
      <div>
        <p className="cartel text-muted-foreground">Planification</p>
        <h3 id="itineraire-titre" className="font-display text-2xl">
          Itinéraire{usingAlternative ? " · alternative adoptée" : ""}
        </h3>
      </div>

      {total !== undefined && budget > 0 ? (
        <div className="flex flex-col gap-1.5">
          <p className={cn("text-sm", over && "text-status-warn")}>
            <span className="font-display text-2xl">{total} min</span> sur {budget} min disponibles
            {over ? ` · dépasse de ${total - budget} min` : ""}
          </p>
          <div
            role="meter"
            aria-label="Durée du parcours par rapport au temps disponible"
            aria-valuemin={0}
            aria-valuemax={budget}
            aria-valuenow={Math.min(total, budget)}
            aria-valuetext={`${total} minutes sur ${budget}`}
            className="h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn("h-full", over ? "bg-status-warn" : "bg-status-allow")}
              style={{ width: `${Math.min(100, (total / budget) * 100)}%` }}
            />
          </div>
        </div>
      ) : null}

      {activeItinerary.length > 0 ? (
        <>
          <StopList stops={activeItinerary} />
          <button
            type="button"
            onClick={onStartTour}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-sm bg-foreground px-4 text-sm font-medium text-background hover:bg-foreground/90"
          >
            Démarrer la visite guidée
          </button>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Aucun itinéraire n'a été composé pour cette demande.</p>
      )}

      {response.explanations.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h4 className="cartel text-muted-foreground">Compromis et explications</h4>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm marker:text-muted-foreground">
            {response.explanations.map((explanation) => (
              <li key={explanation}>{explanation}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

/** Ameni's slot: relevance score and reasons per exhibit. */
function RecommendationsPanel({ response }: { response: CopilotResponse }) {
  const { setOpenExhibitId } = useMuseum();
  if (response.recommendations.length === 0) return null;
  return (
    <section aria-labelledby="recommandations-titre" className="flex flex-col gap-4">
      <div>
        <p className="cartel text-muted-foreground">Recommandation</p>
        <h3 id="recommandations-titre" className="font-display text-2xl">
          Pourquoi ces expositions
        </h3>
      </div>
      <ul className="flex flex-col gap-4">
        {response.recommendations.map((recommendation) => {
          const exhibit = getExhibit(recommendation.exhibit_id);
          const percent = Math.round(recommendation.relevance_score * 100);
          return (
            <li key={recommendation.exhibit_id} className="flex flex-col gap-2 border-t border-border pt-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                <button
                  type="button"
                  onClick={() => setOpenExhibitId(recommendation.exhibit_id)}
                  className="cursor-pointer text-left font-display text-lg leading-snug underline-offset-4 hover:underline"
                >
                  {exhibit?.title ?? recommendation.exhibit_id}
                </button>
                <span className="cartel shrink-0 text-foreground">{percent} %</span>
              </div>
              <div
                role="meter"
                aria-label={`Pertinence de « ${exhibit?.title ?? recommendation.exhibit_id} »`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="h-1 overflow-hidden rounded-full bg-muted"
              >
                <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
              </div>
              <ul className="flex flex-wrap gap-1.5" aria-label="Raisons">
                {recommendation.reasons.map((reason) => (
                  <li key={reason} className="rounded-sm bg-foreground/10 px-2 py-1 text-xs">
                    {reason}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
