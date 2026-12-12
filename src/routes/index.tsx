import { useCallback, useMemo } from "react";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Film, Music, Play, Search } from "lucide-react";
import { z } from "zod";
import { PlayerModal } from "@/components/PlayerModal";
import { SiteHeader } from "@/components/SiteHeader";
import { formatAdded, mediaListOptions } from "@/lib/media.queries";
import type { MediaItem } from "@/lib/media.types";

const searchSchema = z.object({
  q: z.string().optional(),
  type: z.string().optional(),
  play: z.string().optional(),
});

const FILTERS = [
  { value: "all", label: "All" },
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
] as const;

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(mediaListOptions),
  head: () => ({
    meta: [
      { title: "RDX Player — Watch videos and listen to audio" },
      {
        name: "description",
        content: "RDX Player: browse, search and play the latest videos and audio in one place.",
      },
      { property: "og:title", content: "RDX Player — Watch videos and listen to audio" },
      {
        property: "og:description",
        content: "Browse, search and play the latest videos and audio in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: HomeError,
  notFoundComponent: () => <p className="p-10 text-center text-muted-foreground">Not found.</p>,
});

function HomeError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-muted-foreground">The media list could not be loaded.</p>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="bg-neon rounded-full px-5 py-2 text-sm font-semibold text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}

function Index() {
  const { data: media } = useSuspenseQuery(mediaListOptions);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const query = search.q ?? "";
  const filter = search.type === "video" || search.type === "audio" ? search.type : "all";

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return media.filter(
      (m) =>
        (filter === "all" || m.type === filter) &&
        (needle === "" || m.title.toLowerCase().includes(needle)),
    );
  }, [media, query, filter]);

  const playing = media.find((m) => m.id === search.play) ?? null;

  const closePlayer = useCallback(() => {
    void navigate({ to: ".", search: (prev) => ({ ...prev, play: undefined }), resetScroll: false });
  }, [navigate]);

  return (
    <div className="min-h-screen">
      <SiteHeader>
        <Link
          to="/admin"
          className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
        >
          Admin
        </Link>
      </SiteHeader>

      <motion.main
        className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.500, delay: 0.200 }}
      >
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            Press play on <span className="text-neon">everything</span>
          </h1>
          <p className="mt-4 text-muted-foreground">
            Videos and audio, ready to watch and listen. Pick one and it starts right here.
          </p>
        </section>

        <section className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Search by title</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                  replace: true,
                  resetScroll: false,
                })
              }
              placeholder="Search by title"
              className="w-full rounded-full border border-input bg-card/70 py-3 pl-11 pr-4 text-sm outline-hidden transition-shadow placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/40"
            />
          </label>
          <div role="group" aria-label="Filter by type" className="flex shrink-0 gap-1 rounded-full border border-border bg-card/70 p-1">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() =>
                  void navigate({
                    to: ".",
                    search: (prev) => ({ ...prev, type: f.value === "all" ? undefined : f.value }),
                    replace: true,
                    resetScroll: false,
                  })
                }
                className="relative rounded-full px-4 py-2 text-sm font-medium"
              >
                {filter === f.value ? (
                  <motion.span
                    layoutId="filter-pill"
                    className="bg-neon absolute inset-0 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  />
                ) : null}
                <span className={filter === f.value ? "relative text-primary-foreground" : "relative text-muted-foreground"}>
                  {f.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {media.length === 0 ? (
          <EmptyState title="Nothing here yet" text="No videos or audio have been added so far. Check back soon." />
        ) : visible.length === 0 ? (
          <EmptyState title="No matches" text="Nothing matches your search. Try another title or filter." />
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, i) => (
              <li key={item.id}>
                <MediaCard
                  item={item}
                  index={i}
                  onOpen={() =>
                    void navigate({
                      to: ".",
                      search: (prev) => ({ ...prev, play: item.id }),
                      resetScroll: false,
                    })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </motion.main>

      <PlayerModal item={playing} onClose={closePlayer} />
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <motion.div
      className="mx-auto mt-16 max-w-md rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center"
      initial={{ opacity: 0, scale: 0.950 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <motion.div
        className="bg-neon mx-auto flex size-14 items-center justify-center rounded-full text-primary-foreground"
        animate={{ scale: [1, 1.100, 1] }}
        transition={{ duration: 2.400, repeat: Infinity }}
      >
        <Play className="size-6" />
      </motion.div>
      <h2 className="mt-5 font-display text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </motion.div>
  );
}

function MediaCard({ item, index, onOpen }: { item: MediaItem; index: number; onOpen: () => void }) {
  const Icon = item.type === "video" ? Film : Music;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Play ${item.title}`}
      className="card-neon group block w-full overflow-hidden rounded-2xl border border-border bg-card/80 text-left outline-hidden backdrop-blur-sm"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.450, delay: Math.min(index, 8) * 0.070 }}
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.970 }}
    >
      <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-secondary">
        <div className="bg-neon absolute inset-0 opacity-20 transition-opacity duration-300 group-hover:opacity-40" />
        <Icon className="absolute right-4 top-4 size-5 text-muted-foreground" />
        <span className="bg-neon relative flex size-14 items-center justify-center rounded-full text-primary-foreground transition-transform duration-300 group-hover:scale-110">
          <Play className="size-6 translate-x-0.5" />
        </span>
      </div>
      <div className="p-4">
        <h3 className="truncate font-semibold">{item.title}</h3>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs">
          <span
            className={
              item.type === "video"
                ? "rounded-full border border-neon-red/50 px-2.5 py-1 font-semibold text-neon-red"
                : "rounded-full border border-neon-purple/50 px-2.5 py-1 font-semibold text-neon-purple"
            }
          >
            {item.type === "video" ? "Video" : "Audio"}
          </span>
          <span className="text-muted-foreground">Added {formatAdded(item.created_at)}</span>
        </div>
      </div>
    </motion.button>
  );
}
