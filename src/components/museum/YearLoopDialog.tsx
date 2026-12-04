import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { exhibitsOfYear, realityOfYear } from "@/data/museum";
import { cn } from "@/lib/utils";
import { useMuseum } from "@/state/museum";

import { ExhibitCard } from "./ExhibitCard";
import { RealityBadge } from "./badges";

/** Level 2: the loop of achievements inside one year. `children` hosts the detail dialog. */
export function YearLoopDialog({ children }: { children?: ReactNode }) {
  const { openYear, setOpenYear } = useMuseum();
  return (
    <Dialog open={openYear !== null} onOpenChange={(open) => !open && setOpenYear(null)}>
      {openYear !== null ? (
        <DialogContent className="max-h-[94vh] w-[calc(100vw-1.5rem)] max-w-5xl overflow-y-auto border-border bg-background p-5 sm:p-8">
          <YearLoop key={openYear} year={openYear} />
          {children}
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function YearLoop({ year }: { year: number }) {
  const { setOpenExhibitId, stepOf } = useMuseum();
  const exhibits = exhibitsOfYear(year);
  const count = exhibits.length;
  const status = realityOfYear(year);
  const [active, setActive] = useState(() =>
    Math.max(0, exhibits.findIndex((e) => stepOf(e.exhibit_id))),
  );
  const pressedInactive = useRef(false);

  const move = (delta: number) => setActive((i) => (i + delta + count) % count);

  return (
    <div className="flex flex-col gap-6">
      <DialogHeader className="items-center gap-3 text-center sm:items-start sm:text-left">
        <RealityBadge status={status} />
        <DialogTitle
          className={cn(
            "font-display text-6xl font-normal leading-none sm:text-7xl",
            status === "fictional_future" && "italic text-future",
          )}
        >
          {year}
        </DialogTitle>
        <DialogDescription className="text-base text-muted-foreground">
          {count === 1 ? "1 réussite exposée cette année." : `${count} réussites exposées cette année.`} Ouvrez une
          carte pour lire le cartel complet.
        </DialogDescription>
      </DialogHeader>

      <div
        role="group"
        aria-roledescription="carrousel"
        aria-label={`Réussites de ${year}`}
        className="relative h-[430px] overflow-hidden"
        style={{ perspective: "1200px" }}
        onKeyDown={(event) => {
          if (count < 2) return;
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
      >
        {exhibits.map((exhibit, i) => {
          let offset = i - active;
          if (count > 2) {
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;
          }
          const distance = Math.abs(offset);
          const hidden = distance > 2;
          return (
            <div
              key={exhibit.exhibit_id}
              className="absolute left-1/2 top-1/2 h-[400px] w-[min(290px,78vw)] transition-[transform,opacity] duration-500 ease-museum"
              style={{
                transform: `translate(-50%, -50%) translateX(${offset * 235}px) translateZ(${-distance * 240}px) rotateY(${offset * -26}deg)`,
                opacity: hidden ? 0 : distance === 0 ? 1 : 0.55,
                visibility: hidden ? "hidden" : "visible",
                zIndex: 10 - distance,
              }}
            >
              <ExhibitCard
                exhibit={exhibit}
                aria-current={i === active ? "true" : undefined}
                onFocus={() => setActive(i)}
                onPointerDown={() => {
                  pressedInactive.current = i !== active;
                }}
                onClick={() => {
                  // A press on a side card only brings it to the front.
                  if (pressedInactive.current) {
                    pressedInactive.current = false;
                    setActive(i);
                    return;
                  }
                  setOpenExhibitId(exhibit.exhibit_id);
                }}
              />
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => move(-1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border px-3 py-2 text-sm hover:bg-accent"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Réussite précédente
          </button>
          <p aria-live="polite" className="cartel min-w-12 text-center text-muted-foreground">
            {active + 1} / {count}
          </p>
          <button
            type="button"
            onClick={() => move(1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border px-3 py-2 text-sm hover:bg-accent"
          >
            Réussite suivante
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
