import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { getExhibit, roomLabel } from "@/data/museum";
import { cn } from "@/lib/utils";
import { useMuseum } from "@/state/museum";

/** Guided visit controls, shown while a tour is running. */
export function TourBar() {
  const { tourIndex, activeItinerary, goToStep, endTour, setOpenExhibitId, drawerOpen } = useMuseum();
  if (tourIndex === null) return null;
  const stop = activeItinerary[tourIndex];
  const exhibit = stop ? getExhibit(stop.exhibit_id) : undefined;
  if (!stop || !exhibit) return null;
  const total = activeItinerary.length;

  return (
    <div
      role="region"
      aria-label="Visite guidée"
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-2xl flex-col gap-3 rounded-md border border-foreground/50 bg-popover/95 p-4 shadow-plaque backdrop-blur-md sm:bottom-6",
        drawerOpen && "lg:right-[432px]",
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0" aria-live="polite">
          <p className="cartel text-muted-foreground">
            Étape {tourIndex + 1}/{total} · {stop.visit_duration} min · {roomLabel(stop.room_id)}
          </p>
          <p className="truncate font-display text-xl">
            {exhibit.year} · {exhibit.title}
          </p>
        </div>
        <button
          type="button"
          onClick={endTour}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X aria-hidden="true" className="size-3.5" />
          Quitter la visite
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => goToStep(tourIndex - 1)}
          disabled={tourIndex === 0}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-border px-3 text-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Étape précédente
        </button>
        <button
          type="button"
          onClick={() => goToStep(tourIndex + 1)}
          disabled={tourIndex === total - 1}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-border px-3 text-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          Étape suivante
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setOpenExhibitId(exhibit.exhibit_id)}
          className="ml-auto inline-flex min-h-10 cursor-pointer items-center rounded-sm bg-foreground px-3 text-sm font-medium text-background hover:bg-foreground/90"
        >
          Lire le cartel
        </button>
      </div>
    </div>
  );
}
