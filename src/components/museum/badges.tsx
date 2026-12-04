import { Check } from "lucide-react";

import { REALITY_LABEL } from "@/data/museum";
import { cn } from "@/lib/utils";
import { formatStep, type StepInfo } from "@/state/museum";
import type { RealityStatus } from "@/types/copilot";

export function RealityBadge({ status, className }: { status: RealityStatus; className?: string }) {
  return (
    <span
      className={cn(
        "cartel inline-flex w-fit items-center gap-1.5 rounded-sm border px-2 py-1",
        status === "historical"
          ? "border-archive/70 bg-archive/15 text-archive"
          : "border-dashed border-future bg-future/10 text-future",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 shrink-0",
          status === "historical" ? "rounded-full bg-archive" : "rotate-45 border border-future",
        )}
      />
      {REALITY_LABEL[status]}
    </span>
  );
}

export function StepBadge({ step, className }: { step: StepInfo; className?: string }) {
  return (
    <span
      className={cn(
        "cartel inline-flex w-fit items-center rounded-sm bg-foreground px-2 py-1 font-medium text-background",
        className,
      )}
    >
      {formatStep(step)}
    </span>
  );
}

export function VisitedBadge({ className }: { className?: string }) {
  return (
    <span className={cn("cartel inline-flex items-center gap-1 text-status-allow", className)}>
      <Check aria-hidden="true" className="size-3" />
      Déjà visitée
    </span>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="none">
      <circle cx="32" cy="32" r="26" className="stroke-archive" strokeWidth="3" />
      <circle cx="32" cy="32" r="15" className="stroke-future" strokeWidth="3" strokeDasharray="5 4" />
      <circle cx="32" cy="32" r="4" className="fill-foreground" />
    </svg>
  );
}
