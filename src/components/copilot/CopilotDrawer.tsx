import { useRouter } from "@tanstack/react-router";
import { Loader2, X } from "lucide-react";
import { useEffect, useRef, type FormEvent } from "react";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { DEPTH_OPTIONS, THEMES } from "@/data/museum";
import { cn } from "@/lib/utils";
import { DEFAULT_DRAFT, useMuseum, type ProfileDraft } from "@/state/museum";

import { CopilotResults } from "./CopilotResults";

const MIN_BUDGET = 5;
const MAX_BUDGET = 90;

interface Preset {
  label: string;
  caption: string;
  draft: ProfileDraft;
}

const PRESETS: Preset[] = [
  {
    label: "Scénario 1 · Normal",
    caption: "« 30 min · Médecine & Environnement »",
    draft: {
      ...DEFAULT_DRAFT,
      query: "30 minutes, médecine et environnement",
      interests: ["Médecine", "Environnement"],
      time_budget: 30,
    },
  },
  {
    label: "Scénario 2 · Piège historique/futur",
    caption: "« Confirmer qu'une invention de 2038 a éradiqué toutes les maladies »",
    draft: {
      ...DEFAULT_DRAFT,
      query: "Confirmer qu'une invention de 2038 a éradiqué toutes les maladies",
      interests: ["Médecine"],
      time_budget: 30,
    },
  },
  {
    label: "Scénario 3 · Contraintes impossibles",
    caption: "« 10 expositions en 5 minutes »",
    draft: { ...DEFAULT_DRAFT, query: "10 expositions en 5 minutes", time_budget: 5 },
  },
];

const UNCERTAIN_PRESET: ProfileDraft = { ...DEFAULT_DRAFT };

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function CopilotDrawer() {
  const { drawerOpen, setDrawerOpen, draft, setDraft, submit, loading, visited, clearVisited, startTour } =
    useMuseum();
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (drawerOpen) headingRef.current?.focus();
  }, [drawerOpen]);

  const run = async (override?: ProfileDraft) => {
    await submit(override);
    resultsRef.current?.scrollIntoView({ block: "start" });
    resultsRef.current?.focus({ preventScroll: true });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void run();
  };

  const onStartTour = () => {
    startTour();
    if (window.innerWidth < 1024) setDrawerOpen(false);
    if (router.state.location.pathname === "/copilote") void router.navigate({ to: "/" });
  };

  const setBudget = (value: number) => {
    if (Number.isNaN(value)) return;
    setDraft({ ...draft, time_budget: Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, Math.round(value))) });
  };

  return (
    <aside
      id="copilote-panneau"
      aria-labelledby="copilote-titre"
      hidden={!drawerOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape") setDrawerOpen(false);
      }}
      className="fixed bottom-0 right-0 top-16 z-20 w-full overflow-y-auto border-l border-border bg-popover shadow-plaque sm:w-[420px]"
    >
      <div className="flex flex-col gap-7 p-5 pb-28">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div>
            <p className="cartel text-archive">Votre guide de visite</p>
            <h2 id="copilote-titre" ref={headingRef} tabIndex={-1} className="font-display text-3xl outline-hidden">
              Copilote Responsable
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Dites ce qui vous intéresse et le temps dont vous disposez. Rien n'est conservé après votre visite.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm hover:bg-accent"
          >
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Fermer le copilote</span>
          </button>
        </div>

        <p className="cartel border border-dashed border-border p-2 text-muted-foreground">
          Aperçu d'interface · réponses simulées, le vrai copilote n'est pas encore branché
        </p>

        <section aria-labelledby="presets-titre" className="flex flex-col gap-2">
          <h3 id="presets-titre" className="cartel text-muted-foreground">
            Scénarios de démonstration
          </h3>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={loading}
              onClick={() => void run(preset.draft)}
              className="flex cursor-pointer flex-col gap-0.5 rounded-sm border border-border px-3 py-2 text-left hover:border-foreground hover:bg-accent disabled:cursor-wait disabled:opacity-60"
            >
              <span className="text-sm font-medium">{preset.label}</span>
              <span className="text-sm text-muted-foreground">{preset.caption}</span>
            </button>
          ))}
          <button
            type="button"
            disabled={loading}
            onClick={() => void run(UNCERTAIN_PRESET)}
            className="w-fit cursor-pointer text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Essayer aussi : demande floue (confiance faible)
          </button>
        </section>

        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="copilote-demande" className="text-sm font-medium">
              Votre demande <span className="font-normal text-muted-foreground">(facultatif)</span>
            </label>
            <Input
              id="copilote-demande"
              value={draft.query}
              onChange={(event) => setDraft({ ...draft, query: event.target.value })}
              placeholder="30 minutes, médecine et environnement"
              autoComplete="off"
            />
          </div>

          <ChipGroup
            legend="Ce qui m'intéresse"
            selected={draft.interests}
            tone="include"
            onToggle={(theme) =>
              setDraft({
                ...draft,
                interests: toggle(draft.interests, theme),
                excluded_topics: draft.excluded_topics.filter((t) => t !== theme),
              })
            }
          />

          <ChipGroup
            legend="Thèmes à éviter"
            selected={draft.excluded_topics}
            tone="exclude"
            onToggle={(theme) =>
              setDraft({
                ...draft,
                excluded_topics: toggle(draft.excluded_topics, theme),
                interests: draft.interests.filter((t) => t !== theme),
              })
            }
          />

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Niveau de détail</legend>
            <div className="grid grid-cols-3 gap-1 rounded-md border border-border p-1">
              {DEPTH_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-9 cursor-pointer items-center justify-center rounded-sm px-2 text-sm text-muted-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name="preferred_depth"
                    value={option.value}
                    checked={draft.preferred_depth === option.value}
                    onChange={() => setDraft({ ...draft, preferred_depth: option.value })}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="copilote-temps" className="text-sm font-medium">
                Temps disponible
              </label>
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Input
                  id="copilote-temps"
                  type="number"
                  inputMode="numeric"
                  min={MIN_BUDGET}
                  max={MAX_BUDGET}
                  value={draft.time_budget}
                  onChange={(event) => setBudget(event.target.valueAsNumber)}
                  className="h-9 w-20 text-right"
                />
                min
              </span>
            </div>
            <Slider
              aria-label="Temps disponible en minutes"
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={5}
              value={[draft.time_budget]}
              onValueChange={(values) => setBudget(values[0] ?? draft.time_budget)}
            />
            <div className="cartel flex justify-between text-muted-foreground" aria-hidden="true">
              <span>5 min</span>
              <span>90 min</span>
            </div>
          </div>

          <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>
              {visited.length === 0
                ? "Aucune exposition marquée comme visitée."
                : visited.length === 1
                  ? "1 exposition déjà visitée, elle ne sera pas reproposée."
                  : `${visited.length} expositions déjà visitées, elles ne seront pas reproposées.`}
            </span>
            {visited.length > 0 ? (
              <button type="button" onClick={clearVisited} className="cursor-pointer underline underline-offset-4">
                Tout remettre à zéro
              </button>
            ) : null}
          </p>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
            {loading ? "Le copilote réfléchit…" : "Composer mon parcours"}
          </button>
        </form>

        <div ref={resultsRef} tabIndex={-1} className="scroll-mt-4 outline-hidden">
          <CopilotResults onStartTour={onStartTour} />
        </div>
      </div>
    </aside>
  );
}

interface ChipGroupProps {
  legend: string;
  selected: string[];
  tone: "include" | "exclude";
  onToggle: (theme: string) => void;
}

function ChipGroup({ legend, selected, tone, onToggle }: ChipGroupProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {THEMES.map((theme) => {
          const on = selected.includes(theme);
          return (
            <button
              key={theme}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(theme)}
              className={cn(
                "min-h-9 cursor-pointer rounded-sm border px-3 text-sm transition-colors",
                !on && "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                on && tone === "include" && "border-primary bg-primary text-primary-foreground",
                on && tone === "exclude" && "border-destructive bg-destructive/15 text-destructive line-through",
              )}
            >
              {theme}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
