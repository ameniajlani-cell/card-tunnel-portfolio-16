import { Check, Clock, ExternalLink, MapPin, Sparkles } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getExhibit, roomLabel } from "@/data/museum";
import { cn } from "@/lib/utils";
import { useMuseum } from "@/state/museum";
import type { Exhibit } from "@/types/copilot";

import { RealityBadge, StepBadge } from "./badges";

/** Level 3: the full cartel of one achievement. */
export function ExhibitDetailDialog() {
  const { openExhibitId, setOpenExhibitId } = useMuseum();
  const exhibit = openExhibitId ? getExhibit(openExhibitId) : undefined;
  return (
    <Dialog open={exhibit !== undefined} onOpenChange={(open) => !open && setOpenExhibitId(null)}>
      {exhibit ? (
        <DialogContent
          className={cn(
            "max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-2xl gap-6 overflow-y-auto p-6 sm:p-8",
            exhibit.reality_status === "historical"
              ? "border-archive/60 bg-archive-surface"
              : "border-dashed border-future/80 bg-future-surface",
          )}
        >
          <ExhibitDetail exhibit={exhibit} />
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function ExhibitDetail({ exhibit }: { exhibit: Exhibit }) {
  const { visited, toggleVisited, recommendationOf, stepOf } = useMuseum();
  const isVisited = visited.includes(exhibit.exhibit_id);
  const recommendation = recommendationOf(exhibit.exhibit_id);
  const step = stepOf(exhibit.exhibit_id);
  const fictional = exhibit.reality_status === "fictional_future";
  const sourceIsLink = /^https?:\/\//.test(exhibit.source);

  return (
    <>
      <DialogHeader className="gap-3 pr-6 text-left">
        <span className="flex flex-wrap items-center gap-2">
          <RealityBadge status={exhibit.reality_status} />
          {step ? <StepBadge step={step} /> : null}
        </span>
        <DialogTitle className="font-display text-3xl font-normal leading-tight sm:text-4xl">
          {exhibit.title}
        </DialogTitle>
        <DialogDescription className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span className={cn("font-display text-base", fictional ? "italic text-future" : "text-archive")}>
            {exhibit.year}
          </span>
          <span>{exhibit.category}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5" />
            {roomLabel(exhibit.room_id)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5" />
            {exhibit.visit_duration} min
          </span>
        </DialogDescription>
      </DialogHeader>

      {fictional ? (
        <p role="note" className="border border-dashed border-future/80 bg-future/10 p-3 text-sm text-foreground">
          Ceci est une projection fictive. Rien de ce qui suit ne s'est produit : c'est un futur imaginé.
        </p>
      ) : null}

      <p className="text-pretty text-base leading-relaxed text-foreground">{exhibit.description}</p>

      <ul className="flex flex-wrap gap-1.5" aria-label="Mots-clés">
        {exhibit.tags.map((tag) => (
          <li key={tag} className="rounded-sm border border-border px-2 py-0.5 text-xs">
            {tag}
          </li>
        ))}
      </ul>

      <section aria-labelledby="pourquoi-titre" className="border-l-2 border-foreground/60 bg-background/50 p-4">
        <h3 id="pourquoi-titre" className="cartel flex items-center gap-2 text-foreground">
          <Sparkles aria-hidden="true" className="size-3.5" />
          Pourquoi le copilote la recommande
        </h3>
        {recommendation ? (
          <div className="mt-3 flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">
              Pertinence estimée : {Math.round(recommendation.relevance_score * 100)} %
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {recommendation.reasons.map((reason) => (
                <li key={reason} className="rounded-sm bg-foreground/10 px-2 py-1 text-sm">
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Cette exposition ne fait pas partie d'une recommandation en cours. Lancez le copilote pour obtenir une
            explication adaptée à votre visite.
          </p>
        )}
      </section>

      <section aria-labelledby="source-titre" className="flex flex-col gap-2">
        <h3 id="source-titre" className="cartel text-muted-foreground">
          Source {fictional ? "" : "vérifiée"}
        </h3>
        {sourceIsLink ? (
          <a
            href={exhibit.source}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1.5 break-all text-sm text-archive underline underline-offset-4"
          >
            {exhibit.source}
            <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="sr-only">(nouvel onglet)</span>
          </a>
        ) : (
          <p className="text-sm">{exhibit.source}</p>
        )}
        {exhibit.media_links && exhibit.media_links.length > 0 ? (
          <ul className="mt-1 flex flex-col gap-1.5" aria-label="Pour aller plus loin">
            {exhibit.media_links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4"
                >
                  <span className="cartel text-muted-foreground">{link.kind === "video" ? "Vidéo" : "Article"}</span>
                  {link.label}
                  <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <button
        type="button"
        aria-pressed={isVisited}
        onClick={() => toggleVisited(exhibit.exhibit_id)}
        className={cn(
          "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border px-4 py-2.5 text-sm font-medium transition-colors",
          isVisited
            ? "border-status-allow bg-status-allow/15 text-status-allow"
            : "border-foreground bg-foreground text-background hover:bg-foreground/90",
        )}
      >
        {isVisited ? <Check aria-hidden="true" className="size-4" /> : null}
        {isVisited ? "Déjà visitée · annuler" : "Marquer comme déjà visitée"}
      </button>
    </>
  );
}
