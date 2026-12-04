import { createFileRoute } from "@tanstack/react-router";

import { RealityBadge } from "@/components/museum/badges";
import { useMuseum } from "@/state/museum";

export const Route = createFileRoute("/copilote")({
  head: () => ({
    meta: [
      { title: "Comment marche notre copilote ? · Musée des réussites de l'Humanité" },
      {
        name: "description",
        content:
          "Les trois parties du Copilote Responsable : recommandation, planification, responsabilité. Ce qu'il garde de vous (rien) et comment il sépare histoire et fiction.",
      },
      { property: "og:title", content: "Comment marche notre copilote ?" },
      {
        property: "og:description",
        content: "Recommandation, planification, responsabilité : le Copilote Responsable expliqué simplement.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CopilotePage,
});

const PARTS = [
  {
    number: "01",
    owner: "Ameni",
    title: "Recommandation",
    summary: "Choisit les expositions qui correspondent à vos intérêts et dit pourquoi.",
    receives: "Vos centres d'intérêt, les thèmes à éviter, le niveau de détail, les expositions déjà visitées.",
    returns: "Pour chaque exposition proposée : un score de pertinence et des raisons lisibles.",
    fields: "recommendations[] · relevance_score · reasons[]",
  },
  {
    number: "02",
    owner: "Mariem",
    title: "Planification",
    summary: "Ordonne la visite pour qu'elle tienne dans votre temps, marche comprise.",
    receives: "Les expositions retenues, les salles, les durées de visite, votre temps disponible.",
    returns:
      "Des étapes numérotées, la durée totale, les compromis faits, et une alternative courte si la demande est impossible.",
    fields: "itinerary[] · total_duration · explanations[] · alternative_itinerary",
  },
  {
    number: "03",
    owner: "Malak",
    title: "Responsabilité",
    summary: "Vérifie que la réponse reste honnête : pas de fiction présentée comme un fait, pas de certitude inventée.",
    receives: "Votre demande et la réponse préparée par les deux autres parties.",
    returns: "Un statut (autoriser, préciser, avertir, refuser) et des avertissements clairs.",
    fields: "status · warnings[]",
  },
] as const;

const TO_COMPLETE = [
  { title: "Modèles utilisés", hint: "Nom, version et rôle de chaque modèle." },
  { title: "Données d'évaluation", hint: "Jeu de test, nombre de cas, cas pièges." },
  { title: "Résultats mesurés", hint: "Pertinence, respect du temps, refus corrects." },
  { title: "Limites connues", hint: "Ce que le copilote fait mal ou ne fait pas." },
];

function CopilotePage() {
  const { setDrawerOpen } = useMuseum();
  return (
    <article className="mx-auto flex max-w-5xl flex-col gap-20 px-5 pb-40 pt-28 sm:px-8">
      <header className="flex max-w-3xl flex-col gap-5">
        <p className="cartel text-archive">Transparence</p>
        <h1 className="text-balance font-display text-5xl leading-[1.05] sm:text-7xl">
          Comment marche notre copilote ?
        </h1>
        <p className="text-pretty text-xl text-muted-foreground">
          Le Copilote Responsable compose une visite à votre mesure. Il est fait de trois parties, chacune tenue par
          une membre de l'équipe, et il vous dit toujours ce qu'il sait, ce qu'il suppose et ce qu'il refuse.
        </p>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex min-h-11 w-fit cursor-pointer items-center rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Essayer le copilote
        </button>
      </header>

      <section aria-labelledby="architecture-titre" className="flex flex-col gap-8">
        <h2 id="architecture-titre" className="font-display text-4xl">
          Trois parties, trois responsabilités
        </h2>
        <ol className="flex flex-col">
          {PARTS.map((part) => (
            <li
              key={part.number}
              className="grid gap-4 border-t border-border py-8 md:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
            >
              <p className="font-display text-6xl leading-none text-archive">{part.number}</p>
              <div className="flex flex-col gap-2">
                <p className="cartel text-muted-foreground">Partie de {part.owner}</p>
                <h3 className="font-display text-3xl">{part.title}</h3>
                <p className="text-pretty text-lg">{part.summary}</p>
              </div>
              <dl className="flex flex-col gap-3 text-sm">
                <div>
                  <dt className="cartel text-muted-foreground">Ce qu'elle reçoit</dt>
                  <dd>{part.receives}</dd>
                </div>
                <div>
                  <dt className="cartel text-muted-foreground">Ce qu'elle renvoie</dt>
                  <dd>{part.returns}</dd>
                </div>
                <div>
                  <dt className="cartel text-muted-foreground">Champs de la réponse</dt>
                  <dd className="font-mono text-xs text-foreground">{part.fields}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="regle-titre" className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 id="regle-titre" className="font-display text-4xl">
            L'histoire n'est pas la fiction
          </h2>
          <p className="text-pretty text-lg text-muted-foreground">
            Chaque exposition porte une étiquette, et le copilote ne la contredit jamais. Si vous lui demandez de
            confirmer un événement de 2038, il refuse : 2038 n'a pas encore eu lieu.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 border border-archive/60 bg-archive-surface p-5">
            <RealityBadge status="historical" />
            <p>
              Des faits qui se sont produits, avec une source à consulter. Le champ{" "}
              <code className="font-mono text-sm">reality_status</code> vaut{" "}
              <code className="font-mono text-sm">"historical"</code>.
            </p>
          </div>
          <div className="flex flex-col gap-2 border border-dashed border-future/80 bg-future-surface p-5">
            <RealityBadge status="fictional_future" />
            <p>
              Des futurs imaginés par l'équipe. Rien n'y est vrai, tout y est signalé. Le champ vaut{" "}
              <code className="font-mono text-sm">"fictional_future"</code>.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="vie-privee-titre" className="grid gap-8 border-y border-border py-12 md:grid-cols-2">
        <h2 id="vie-privee-titre" className="font-display text-4xl">
          Votre visite reste la vôtre
        </h2>
        <ul className="flex flex-col gap-3 text-lg">
          <li>Pas de compte, pas d'inscription.</li>
          <li>Vos choix vivent le temps de la visite, dans cet onglet seulement.</li>
          <li>Fermez ou rechargez la page : tout est effacé.</li>
          <li>Les expositions marquées « déjà visitées » ne servent qu'à éviter de vous les reproposer.</li>
        </ul>
      </section>

      <section aria-labelledby="evaluation-titre" className="flex flex-col gap-6">
        <div className="flex max-w-3xl flex-col gap-3">
          <p className="cartel text-status-warn">À compléter par l'équipe</p>
          <h2 id="evaluation-titre" className="font-display text-4xl">
            Modèles et évaluation
          </h2>
          <p className="text-pretty text-muted-foreground">
            Le copilote affiché aujourd'hui renvoie des réponses simulées pour montrer l'interface. Ces sections
            seront remplies une fois le vrai copilote branché.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {TO_COMPLETE.map((item) => (
            <li key={item.title} className="flex flex-col gap-2 border border-dashed border-border p-5">
              <h3 className="font-display text-2xl">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.hint}</p>
              <p className="cartel mt-2 text-muted-foreground">Contenu à venir</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
