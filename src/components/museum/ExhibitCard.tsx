import { Clock, MapPin } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

import { roomLabel } from "@/data/museum";
import { cn } from "@/lib/utils";
import { useMuseum } from "@/state/museum";
import type { Exhibit } from "@/types/copilot";

import { RealityBadge, StepBadge, VisitedBadge } from "./badges";

interface ExhibitCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  exhibit: Exhibit;
}

/** The light card face: no media, no long text. Opens the detail view on click. */
export function ExhibitCard({ exhibit, className, ...props }: ExhibitCardProps) {
  const { stepOf, visited, activeItinerary } = useMuseum();
  const step = stepOf(exhibit.exhibit_id);
  const dimmed = activeItinerary.length > 0 && !step;
  const historical = exhibit.reality_status === "historical";

  return (
    <button
      type="button"
      id={`expo-${exhibit.exhibit_id}`}
      data-reality={exhibit.reality_status}
      className={cn(
        "flex h-full w-full cursor-pointer flex-col gap-3 rounded-md border p-5 text-left shadow-plaque transition-[filter,border-color] duration-300",
        historical
          ? "border-archive/50 bg-archive-surface hover:border-archive"
          : "border-dashed border-future/70 bg-future-surface hover:border-future",
        step && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
        dimmed && "brightness-50 saturate-50 hover:brightness-100 hover:saturate-100 focus-visible:brightness-100 focus-visible:saturate-100",
        className,
      )}
      {...props}
    >
      <span className="flex flex-wrap items-center gap-2">
        <RealityBadge status={exhibit.reality_status} />
        {step ? <StepBadge step={step} /> : null}
      </span>
      <span className="flex items-baseline gap-3">
        <span className={cn("font-display text-3xl leading-none", historical ? "text-archive" : "italic text-future")}>
          {exhibit.year}
        </span>
        {visited.includes(exhibit.exhibit_id) ? <VisitedBadge /> : null}
      </span>
      <span className="font-display text-xl leading-tight text-foreground">{exhibit.title}</span>
      <span className="line-clamp-2 text-sm text-muted-foreground">{exhibit.short_description}</span>
      <span className="mt-auto flex flex-col gap-2">
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5" />
            {roomLabel(exhibit.room_id)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5" />
            {exhibit.visit_duration} min
          </span>
        </span>
        <span className="flex flex-wrap gap-1.5">
          {exhibit.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-sm border border-border px-1.5 py-0.5 text-xs text-foreground">
              {tag}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}
