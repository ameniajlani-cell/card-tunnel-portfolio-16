import { Link } from "@tanstack/react-router";
import { Compass, HelpCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useMuseum } from "@/state/museum";

import { BrandMark } from "./badges";

const viewLink =
  "inline-flex min-h-9 items-center rounded-sm px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-foreground data-[status=active]:text-background sm:px-3 sm:text-sm";

export function SiteHeader() {
  const { drawerOpen, setDrawerOpen, activeItinerary } = useMuseum();
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:flex sm:gap-4 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:mr-auto">
          <BrandMark className="size-8 shrink-0" />
          <span className="hidden min-w-0 flex-col leading-none md:flex">
            <span className="truncate font-display text-lg">Musée des réussites</span>
            <span className="cartel text-muted-foreground">2006 → 2046</span>
          </span>
          <span className="sr-only md:hidden">Musée des réussites de l'Humanité</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav aria-label="Mode d'affichage" className="flex rounded-md border border-border p-0.5">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={viewLink}
            >
              <span className="hidden lg:inline">Vue&nbsp;</span>Tunnel 3D
            </Link>
            <Link
              to="/parcours"
              className={viewLink}
            >
              <span className="hidden lg:inline">Vue Parcours&nbsp;</span>Accessible
            </Link>
          </nav>

          <Link
            to="/copilote"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm px-2 text-sm text-muted-foreground hover:text-foreground data-[status=active]:text-foreground data-[status=active]:underline data-[status=active]:underline-offset-4"
          >
            <HelpCircle aria-hidden="true" className="size-4 shrink-0" />
            <span className="sr-only xl:not-sr-only">Comment marche notre copilote ?</span>
          </Link>

          <button
            type="button"
            aria-expanded={drawerOpen}
            aria-controls="copilote-panneau"
            onClick={() => setDrawerOpen(!drawerOpen)}
            className={cn(
              "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-3 text-sm font-medium transition-colors",
              drawerOpen
                ? "border-foreground bg-foreground text-background"
                : "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            <Compass aria-hidden="true" className="size-4 shrink-0" />
            Copilote
            {activeItinerary.length > 0 ? (
              <span className="cartel rounded-sm bg-background/20 px-1">
                {activeItinerary.length}
                <span className="sr-only"> étapes dans le parcours</span>
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
