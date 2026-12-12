import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { Info, LogOut, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { driveViewUrl, extractDriveFileId } from "@/lib/drive";
import { adminLogout, deleteMedia, getAdminStatus, saveMedia } from "@/lib/media.functions";
import { formatAdded, mediaListOptions } from "@/lib/media.queries";
import type { MediaItem, MediaType } from "@/lib/media.types";

export const Route = createFileRoute("/admin/")({
  // UI gate only; every write re-checks the admin session on the server.
  beforeLoad: async () => {
    const { isAdmin } = await getAdminStatus();
    if (!isAdmin) throw redirect({ to: "/admin/login" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(mediaListOptions),
  head: () => ({
    meta: [
      { title: "Admin dashboard — RDX Player" },
      { name: "description", content: "Add, edit and remove RDX Player media." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin dashboard — RDX Player" },
      { property: "og:description", content: "Add, edit and remove RDX Player media." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminDashboard,
  errorComponent: AdminError,
  notFoundComponent: () => <p className="p-10 text-center text-muted-foreground">Not found.</p>,
});

function AdminError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-muted-foreground">The dashboard could not be loaded.</p>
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

function AdminDashboard() {
  const { data: media } = useSuspenseQuery(mediaListOptions);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const save = useServerFn(saveMedia);
  const remove = useServerFn(deleteMedia);
  const logout = useServerFn(adminLogout);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [type, setType] = useState<MediaType>("video");
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setLink("");
    setType("video");
    setError(null);
  }

  const saveMutation = useMutation({
    mutationFn: save,
    onSuccess: async (result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(editingId ? "Media updated" : "Media added");
      resetForm();
      await queryClient.invalidateQueries({ queryKey: mediaListOptions.queryKey });
    },
    onError: () => setError("Could not save. Sign in again and retry."),
  });

  const deleteMutation = useMutation({
    mutationFn: remove,
    onSuccess: async () => {
      toast.success("Media deleted");
      await queryClient.invalidateQueries({ queryKey: mediaListOptions.queryKey });
    },
    onError: () => toast.error("Could not delete. Sign in again and retry."),
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => void navigate({ to: "/admin/login" }),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (!extractDriveFileId(link)) {
      setError("That is not a valid Google Drive link.");
      return;
    }
    saveMutation.mutate({
      data: { ...(editingId ? { id: editingId } : {}), title, link, type },
    });
  }

  function startEdit(item: MediaItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setLink(driveViewUrl(item.drive_file_id));
    setType(item.type);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const field =
    "mt-1.5 w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-3 focus:ring-ring/40";

  return (
    <div className="min-h-screen">
      <SiteHeader>
        <motion.button
          type="button"
          onClick={() => logoutMutation.mutate({})}
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground hover:border-primary hover:text-foreground"
          whileTap={{ scale: 0.950 }}
        >
          <LogOut className="size-4" /> Logout
        </motion.button>
      </SiteHeader>

      <motion.main
        className="mx-auto grid max-w-6xl gap-8 px-4 pb-20 pt-8 sm:px-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.450, delay: 0.150 }}
      >
        <section className="h-fit rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm">
          <h1 className="font-display text-lg font-bold">{editingId ? "Edit media" : "Add media"}</h1>
          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            <label className="block text-sm font-medium">
              Title
              <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
            </label>
            <label className="block text-sm font-medium">
              Google Drive link
              <input
                className={field}
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://drive.google.com/file/d/…/view"
                inputMode="url"
              />
            </label>
            <fieldset>
              <legend className="text-sm font-medium">Type</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(["video", "audio"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={type === t}
                    onClick={() => setType(t)}
                    className={
                      type === t
                        ? "bg-neon rounded-lg py-2 text-sm font-semibold text-primary-foreground"
                        : "rounded-lg border border-input py-2 text-sm text-muted-foreground hover:text-foreground"
                    }
                  >
                    {t === "video" ? "Video" : "Audio"}
                  </button>
                ))}
              </div>
            </fieldset>
            {error ? (
              <p role="alert" className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <div className="flex gap-2">
              <motion.button
                type="submit"
                disabled={saveMutation.isPending}
                className="bg-neon flex-1 rounded-lg py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
                whileHover={{ scale: 1.020 }}
                whileTap={{ scale: 0.970 }}
              >
                {saveMutation.isPending ? "Saving…" : editingId ? "Save changes" : "Add media"}
              </motion.button>
              {editingId ? (
                <button type="button" onClick={resetForm} className="rounded-lg border border-input px-4 text-sm text-muted-foreground hover:text-foreground">
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
          <p className="mt-5 flex gap-2 rounded-lg border border-accent/40 bg-accent/10 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>The Drive file must be shared as &lsquo;Anyone with the link – Viewer&rsquo;.</span>
          </p>
        </section>

        <section className="min-w-0">
          <h2 className="font-display text-lg font-bold">
            Saved media <span className="text-sm font-normal text-muted-foreground">({media.length})</span>
          </h2>
          {media.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Nothing saved yet. Add your first video or audio with the form.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              <AnimatePresence initial={false}>
                {media.map((item) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card/80 p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{item.title}</p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {item.type === "video" ? "Video" : "Audio"} · Added {formatAdded(item.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-2 text-xs hover:border-accent hover:text-foreground"
                      >
                        <Pencil className="size-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          if (window.confirm(`Delete "${item.title}"?`)) {
                            if (editingId === item.id) resetForm();
                            deleteMutation.mutate({ data: { id: item.id } });
                          }
                        }}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/50 px-3 py-2 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </motion.main>
    </div>
  );
}
