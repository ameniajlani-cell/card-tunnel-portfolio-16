import { ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  LAST_HISTORICAL_YEAR,
  PLACEHOLDER_LABEL,
  REALITY_SHORT,
  TUNNEL_SLOTS,
  exhibitsOfYear,
  realityOfYear,
  slotIndexOfYear,
} from "@/data/museum";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { useMuseum, type StepInfo } from "@/state/museum";

import { RealityBadge, StepBadge } from "./badges";

/** Scroll distance (px) between two years. */
const SLOT_PX = 360;
/** Depth (px) between two years inside the tunnel. */
const PITCH = 900;
const PERSPECTIVE = 1100;
/** Slots of empty depth before 2006, where the title sits. */
const INTRO = 1.4;
const GOLDEN_ANGLE = 2.39996;
const SLOT_COUNT = TUNNEL_SLOTS.length;
const GATE_INDEX = TUNNEL_SLOTS.findIndex((s) => s.kind === "gate");
const JUMP_YEARS = [2006, 2016, 2026, 2036, 2046];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Where a slot hangs on the tunnel wall. The gate sits on the axis. */
function slotPosition(index: number, radius: number): [number, number] {
  if (index === GATE_INDEX) return [0, 0];
  const angle = index * GOLDEN_ANGLE;
  return [radius * Math.cos(angle), radius * 0.6 * Math.sin(angle)];
}

function scrollTopOfSlot(index: number): number {
  return (index + INTRO) * SLOT_PX;
}

export function Tunnel() {
  const { setOpenYear, stepOf, activeItinerary, focusRequest, drawerOpen, tourIndex } = useMuseum();
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const worldRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ringRefs = useRef<(HTMLDivElement | null)[]>([]);
  const radiusRef = useRef(300);
  const [radius, setRadius] = useState(300);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const measure = () => {
      const next = Math.round(Math.min(window.innerWidth, window.innerHeight) * 0.3);
      radiusRef.current = next;
      setRadius(next);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // The camera: one loop that follows the scroll position and places every slot.
  useEffect(() => {
    let raf = 0;
    let current = window.scrollY / SLOT_PX - INTRO;
    let drawn = Number.NaN;
    let drawnRadius = Number.NaN;
    let lastActive = -1;
    let lastEntered: boolean | null = null;

    const draw = (cur: number) => {
      const r = radiusRef.current;
      const c = clamp(cur, 0, SLOT_COUNT - 1);
      const i0 = Math.floor(c);
      const i1 = Math.min(SLOT_COUNT - 1, i0 + 1);
      const f = smooth(c - i0);
      const [x0, y0] = slotPosition(i0, r);
      const [x1, y1] = slotPosition(i1, r);
      const approach = cur < 0 ? clamp(1 + cur / INTRO) : 1;
      const cx = (x0 + (x1 - x0) * f) * approach;
      const cy = (y0 + (y1 - y0) * f) * approach;
      if (worldRef.current) {
        worldRef.current.style.transform = `translate3d(${-cx}px, ${-cy}px, ${cur * PITCH}px)`;
      }

      const place = (el: HTMLDivElement | null, ahead: number) => {
        if (!el) return;
        const opacity =
          ahead < 0 ? clamp(1 + ahead / 420) : clamp(1 - (ahead - PITCH * 3) / (PITCH * 2.5));
        el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity > 0.4 ? "auto" : "none";
      };
      slotRefs.current.forEach((el, i) => place(el, (i - cur) * PITCH));
      ringRefs.current.forEach((el, i) => place(el, (i + 0.5 - cur) * PITCH));

      if (introRef.current) {
        const opacity = clamp((-cur / INTRO) * 1.7 - 0.25);
        introRef.current.style.opacity = opacity.toFixed(3);
        introRef.current.style.visibility = opacity > 0.01 ? "visible" : "hidden";
      }

      const nextActive = clamp(Math.round(cur), 0, SLOT_COUNT - 1);
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActive(nextActive);
      }
      const nextEntered = cur > -0.6;
      if (nextEntered !== lastEntered) {
        lastEntered = nextEntered;
        setEntered(nextEntered);
      }
    };

    const frame = () => {
      const target = window.scrollY / SLOT_PX - INTRO;
      current = reducedRef.current ? target : current + (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0005) current = target;
      if (current !== drawn || radiusRef.current !== drawnRadius) {
        draw(current);
        drawn = current;
        drawnRadius = radiusRef.current;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const goToSlot = useCallback((index: number) => {
    window.scrollTo({
      top: scrollTopOfSlot(clamp(index, 0, SLOT_COUNT - 1)),
      behavior: reducedRef.current ? "auto" : "smooth",
    });
  }, []);

  // Guided tour: bring the camera to the year of the current stop.
  useEffect(() => {
    if (tourIndex === null || !focusRequest) return;
    goToSlot(slotIndexOfYear(focusRequest.year));
  }, [focusRequest, tourIndex, goToSlot]);

  const activeSlot = TUNNEL_SLOTS[active];
  const activeYear = activeSlot?.kind === "year" ? activeSlot.year : null;
  const inFuture = active > GATE_INDEX;
  const itineraryActive = activeItinerary.length > 0;
  const tourExhibitId = tourIndex !== null ? activeItinerary[tourIndex]?.exhibit_id : undefined;

  const announcement =
    activeYear === null
      ? "Seuil des époques, entre 2026 et 2027"
      : `${activeYear}, ${REALITY_SHORT[realityOfYear(activeYear)]}, ${countLabel(exhibitsOfYear(activeYear).length, activeYear)}`;

  return (
    <>
      {/* The scroll track: its height is the length of the tunnel. */}
      <div aria-hidden="true" style={{ height: `calc(100vh + ${(SLOT_COUNT - 1 + INTRO) * SLOT_PX}px)` }} />

      <section
        aria-label="Tunnel des années 2006 à 2046"
        className={cn(
          "fixed inset-0 overflow-hidden transition-[background-color,right] duration-1000",
          inFuture ? "bg-future-wall" : "bg-background",
          drawerOpen && "lg:right-[420px]",
        )}
        style={{ perspective: `${PERSPECTIVE}px` }}
      >
        <div ref={worldRef} className="preserve-3d absolute left-1/2 top-1/2 will-change-transform">
          {TUNNEL_SLOTS.map((slot, i) => {
            const future = i > GATE_INDEX;
            const size = radius * 2 + 560;
            return (
              <div
                key={`ring-${i}`}
                ref={(el) => {
                  ringRefs.current[i] = el;
                }}
                aria-hidden="true"
                className={cn(
                  "absolute left-0 top-0 rounded-[50%] border",
                  future ? "border-dashed border-future/35" : "border-archive/30",
                  slot.kind === "gate" && "border-2 border-foreground/50",
                )}
                style={{
                  width: size,
                  height: size * 0.72,
                  visibility: "hidden",
                  opacity: 0,
                  transform: `translate3d(${-size / 2}px, ${(-size * 0.72) / 2}px, ${-(i + 0.5) * PITCH}px)`,
                }}
              />
            );
          })}

          {TUNNEL_SLOTS.map((slot, i) => {
            const [x, y] = slotPosition(i, radius);
            return (
              <div
                key={slot.kind === "gate" ? "gate" : slot.year}
                ref={(el) => {
                  slotRefs.current[i] = el;
                }}
                className="absolute left-0 top-0"
                style={{
                  visibility: "hidden",
                  opacity: 0,
                  transform: `translate3d(${x}px, ${y}px, ${-i * PITCH}px) translate(-50%, -50%)`,
                }}
              >
                {slot.kind === "gate" ? (
                  <EraGate />
                ) : (
                  <YearCell
                    year={slot.year}
                    steps={exhibitsOfYear(slot.year).flatMap((e) => stepOf(e.exhibit_id) ?? [])}
                    dimmed={itineraryActive && !exhibitsOfYear(slot.year).some((e) => stepOf(e.exhibit_id))}
                    current={exhibitsOfYear(slot.year).some((e) => e.exhibit_id === tourExhibitId)}
                    onOpen={() => setOpenYear(slot.year)}
                    onFocus={() => goToSlot(i)}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Title, shown before entering the tunnel. */}
        <div
          ref={introRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="absolute inset-0 bg-radial from-background/85 via-background/45 to-transparent" />
          <p className="cartel relative text-archive">Nuit de l'Info 2026 · 20e édition</p>
          <h1 className="relative mt-4 max-w-4xl text-balance font-display text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">
            Musée des réussites de l'Humanité
          </h1>
          <p className="relative mt-5 max-w-xl text-pretty text-lg text-muted-foreground">
            Quarante ans d'inventions et de découvertes, de 2006 à 2046. Vingt ans d'histoire documentée, puis
            vingt ans de futurs imaginés.
          </p>
          <p className="cartel relative mt-10 flex items-center gap-3 text-foreground">
            <span aria-hidden="true" className="h-px w-10 bg-foreground/50" />
            Faites défiler pour entrer
            <span aria-hidden="true" className="h-px w-10 bg-foreground/50" />
          </p>
        </div>

        {/* Where you are, and how to move without scrolling. */}
        <div
          className={cn(
            "absolute left-5 flex items-end gap-4 transition-[opacity,bottom] duration-500 sm:left-8",
            tourIndex === null ? "bottom-5 sm:bottom-8" : "bottom-40 max-sm:hidden",
            entered ? "opacity-100" : "opacity-0",
          )}
        >
          <div>
            <p className={cn("cartel", inFuture ? "text-future" : "text-archive")}>
              {activeYear === null ? "Seuil des époques" : REALITY_SHORT[realityOfYear(activeYear)]}
            </p>
            <p className={cn("font-display text-5xl leading-none sm:text-6xl", inFuture && "italic")}>
              {activeYear ?? "2026 | 2027"}
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => goToSlot(active - 1)}
              disabled={!entered || active === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-background/70 px-2.5 py-1.5 text-xs backdrop-blur-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronUp aria-hidden="true" className="size-3.5" />
              Année précédente
            </button>
            <button
              type="button"
              onClick={() => goToSlot(entered ? active + 1 : 0)}
              disabled={active === SLOT_COUNT - 1}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-background/70 px-2.5 py-1.5 text-xs backdrop-blur-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronDown aria-hidden="true" className="size-3.5" />
              Année suivante
            </button>
          </div>
        </div>

        <nav
          aria-label="Aller à une année"
          className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-3 sm:flex"
        >
          {JUMP_YEARS.map((year) => {
            const isCurrent =
              activeYear !== null && entered && activeYear >= year && activeYear < year + 10;
            return (
              <button
                key={year}
                type="button"
                onClick={() => goToSlot(slotIndexOfYear(year))}
                aria-current={isCurrent ? "true" : undefined}
                className={cn(
                  "cartel flex cursor-pointer items-center gap-2 py-1 text-muted-foreground hover:text-foreground",
                  isCurrent && "text-foreground",
                )}
              >
                {year}
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px bg-current transition-[width] duration-300",
                    isCurrent ? "w-8" : "w-3",
                    year > LAST_HISTORICAL_YEAR && "border-t border-dashed border-current bg-transparent",
                  )}
                />
              </button>
            );
          })}
        </nav>

        <p aria-live="polite" className="sr-only">
          {entered ? announcement : ""}
        </p>
      </section>
    </>
  );
}

function countLabel(count: number, year: number): string {
  if (count === 0) return year > LAST_HISTORICAL_YEAR ? PLACEHOLDER_LABEL : "aucune réussite exposée";
  return count === 1 ? "1 réussite" : `${count} réussites`;
}

interface YearCellProps {
  year: number;
  steps: StepInfo[];
  dimmed: boolean;
  current: boolean;
  onOpen: () => void;
  onFocus: () => void;
}

function YearCell({ year, steps, dimmed, current, onOpen, onFocus }: YearCellProps) {
  const exhibits = exhibitsOfYear(year);
  const status = realityOfYear(year);
  const historical = status === "historical";
  const frame = "flex h-[340px] w-[250px] flex-col rounded-md border p-5 text-left sm:h-[390px] sm:w-[300px]";

  if (exhibits.length === 0) {
    return (
      <div
        className={cn(
          frame,
          "items-center justify-center gap-4 border-dashed border-future/50 bg-future-wall text-center",
        )}
      >
        <p className="font-display text-6xl italic leading-none text-future/70">{year}</p>
        <p className="cartel text-future">{PLACEHOLDER_LABEL}</p>
        <p className="max-w-[18ch] text-sm text-muted-foreground">Cette année attend encore sa réussite.</p>
      </div>
    );
  }

  const first = exhibits[0];
  return (
    <button
      type="button"
      onClick={onOpen}
      onFocus={onFocus}
      data-reality={status}
      aria-label={`${year}, ${REALITY_SHORT[status]}, ${countLabel(exhibits.length, year)}. Ouvrir`}
      className={cn(
        frame,
        "group cursor-pointer shadow-plaque transition-[filter,border-color] duration-500",
        historical
          ? "border-archive/60 bg-archive-surface hover:border-archive"
          : "border-dashed border-future/80 bg-future-surface hover:border-future",
        current && "ring-2 ring-foreground ring-offset-4 ring-offset-background",
        dimmed && "brightness-[0.45] saturate-50 hover:brightness-100 hover:saturate-100 focus-visible:brightness-100 focus-visible:saturate-100",
      )}
    >
      <RealityBadge status={status} />
      <span
        className={cn(
          "mt-5 font-display text-7xl leading-none sm:text-8xl",
          historical ? "text-foreground" : "italic text-future",
        )}
      >
        {year}
      </span>
      {steps.length > 0 ? (
        <span className="mt-4 flex flex-wrap gap-1.5">
          {steps.map((step) => (
            <StepBadge key={step.order} step={step} />
          ))}
        </span>
      ) : null}
      <span className="mt-auto flex flex-col gap-2">
        <span className="cartel text-muted-foreground">{countLabel(exhibits.length, year)}</span>
        <span className="line-clamp-2 font-display text-lg leading-snug">{first?.title}</span>
        <span
          className={cn(
            "mt-1 text-sm underline-offset-4 group-hover:underline",
            historical ? "text-archive" : "text-future",
          )}
        >
          Entrer dans l'année →
        </span>
      </span>
    </button>
  );
}

function EraGate() {
  return (
    <div className="flex w-[min(86vw,640px)] flex-col items-center gap-5 border-y-2 border-foreground/60 bg-background/80 px-6 py-10 text-center backdrop-blur-sm">
      <p className="cartel text-foreground">Seuil des époques</p>
      <p className="flex items-center gap-4 font-display text-5xl leading-none sm:gap-6 sm:text-7xl">
        <span className="text-archive">2026</span>
        <span aria-hidden="true" className="h-16 w-px bg-foreground/60" />
        <span className="italic text-future">2027</span>
      </p>
      <div className="grid w-full gap-4 text-sm sm:grid-cols-2">
        <p className="border border-archive/60 bg-archive-surface p-3">
          <span className="cartel block text-archive">Derrière vous</span>
          L'histoire documentée, avec ses sources.
        </p>
        <p className="border border-dashed border-future/80 bg-future-surface p-3">
          <span className="cartel block text-future">Devant vous</span>
          Des futurs imaginés. Rien n'y est un fait.
        </p>
      </div>
    </div>
  );
}
