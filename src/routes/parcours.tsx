import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import { ExhibitCard } from "@/components/museum/ExhibitCard";
import { RealityBadge } from "@/components/museum/badges";
import {
  LAST_HISTORICAL_YEAR,
  PLACEHOLDER_LABEL,
  YEARS,
  catalog,
  exhibitsOfYear,
} from "@/data/museum";
import { useMuseum } from "@/state/museum";
import type { Exhibit, RealityStatus } from "@/types/copilot";

export const Route = createFileRoute("/parcours")({
  head: () => ({
    meta: [
      { title: "Vue Parcours Accessible · Musée des réussites de l'Humanité" },
      {
        name: "description",
        content:
          "Toutes les expositions du musée en liste claire, lisible au clavier et sans animation : faits historiques 2006–2026 et projections fictives 2027–2046.",
      },
      { property: "og:title", content: "Vue Parcours Accessible · Musée des réussites de l'Humanité" },
      {
        property: "og:description",
        content: "Le musée en liste simple, année par année, sans effet 3D.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Parcours,
});

const historical = catalog.filter((e) => e.reality_status === "historical");
const fictional = catalog.filter((e) => e.reality_status === "fictional_future");
const openYears = YEARS.filter((y) => y > LAST_HISTORICAL_YEAR && exhibitsOfYear(y).length === 0);

function Parcours() {
  const { focusRequest, tourIndex } = useMuseum();

  // Guided tour: bring the current stop into view and give it focus.
  useEffect(() => {
    if (tourIndex === null || !focusRequest) return;
    const card = document.getElementById(`expo-${focusRequest.exhibitId}`);
    card?.scrollIntoView({ block: "center" });
    card?.focus({ preventScroll: true });
  }, [focusRequest, tourIndex]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-5 pb-40 pt-28 sm:px-8">
      <header className="flex max-w-3xl flex-col gap-4">
        <p className="cartel text-archive">Vue Parcours Accessible</p>
        <h1 className="text-balance font-display text-5xl leading-[1.05] sm:text-6xl">
          Toutes les réussites, année par année
        </h1>
        <p className="text-pretty text-lg text-muted-foreground">
          La même collection que le tunnel, en liste simple. Chaque carte s'ouvre avec la touche Entrée. Les faits
          historiques et les projections fictives sont séparés et signalés.
        </p>
      </header>

      <Era
        id="histoire"
        status="historical"
        title="L'histoire documentée"
        intro="De 2006 à 2026. Chaque exposition renvoie vers une source."
        exhibits={historical}
      />

      <div role="separator" aria-label="Seuil des époques, entre 2026 et 2027" className="flex items-center gap-4">
        <span className="h-px flex-1 bg-archive/60" />
        <span className="cartel text-center text-foreground">Seuil des époques · 2026 | 2027</span>
        <span className="h-px flex-1 border-t border-dashed border-future" />
      </div>

      <Era
        id="futur"
        status="fictional_future"
        title="Les futurs imaginés"
        intro="De 2027 à 2046. Tout ce qui suit est de la fiction : rien ne s'est produit."
        exhibits={fictional}
      >
        <p className="border border-dashed border-future/50 p-4 text-sm text-muted-foreground">
          <span className="cartel block text-future">{PLACEHOLDER_LABEL}</span>
          Ces années attendent encore leur réussite : {openYears.join(", ")}.
        </p>
      </Era>
    </div>
  );
}

interface EraProps {
  id: string;
  status: RealityStatus;
  title: string;
  intro: string;
  exhibits: Exhibit[];
  children?: React.ReactNode;
}

function Era({ id, status, title, intro, exhibits, children }: EraProps) {
  const { setOpenExhibitId } = useMuseum();
  return (
    <section aria-labelledby={`${id}-titre`} className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <RealityBadge status={status} />
        <h2 id={`${id}-titre`} className="font-display text-4xl">
          {title}
        </h2>
        <p className="text-muted-foreground">{intro}</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {exhibits.map((exhibit) => (
          <li key={exhibit.exhibit_id} className="min-h-[300px]">
            <ExhibitCard exhibit={exhibit} onClick={() => setOpenExhibitId(exhibit.exhibit_id)} />
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
