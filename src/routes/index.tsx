import { Link, createFileRoute } from "@tanstack/react-router";

import { Tunnel } from "@/components/museum/Tunnel";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Musée des réussites de l'Humanité · Tunnel 3D 2006 → 2046" },
      {
        name: "description",
        content:
          "Traversez quarante ans de réussites dans un tunnel 3D : l'histoire documentée de 2006 à 2026, puis les projections fictives jusqu'en 2046.",
      },
      { property: "og:title", content: "Musée des réussites de l'Humanité · Tunnel 3D" },
      {
        property: "og:description",
        content: "Quarante ans d'inventions et de découvertes, de 2006 à 2046, à parcourir année par année.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const reduced = useReducedMotion();
  return (
    <>
      <Tunnel />
      {reduced ? (
        <p className="fixed inset-x-3 top-20 z-10 mx-auto w-fit max-w-xl rounded-sm border border-border bg-popover px-4 py-2 text-center text-sm">
          Vous préférez moins d'animations ?{" "}
          <Link to="/parcours" className="underline underline-offset-4">
            Ouvrir la Vue Parcours Accessible
          </Link>
        </p>
      ) : null}
    </>
  );
}
