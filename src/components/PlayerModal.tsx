import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { drivePreviewUrl } from "@/lib/drive";
import { formatAdded } from "@/lib/media.queries";
import type { MediaItem } from "@/lib/media.types";

export function PlayerModal({ item, onClose }: { item: MediaItem | null; onClose: () => void }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-3 backdrop-blur-md sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            className="glow-strong w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card"
            initial={{ opacity: 0, scale: 0.850, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.900, y: 30 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <h2 className="truncate font-display text-base font-bold sm:text-lg">{item.title}</h2>
                <p className="text-xs text-muted-foreground">
                  {item.type === "video" ? "Video" : "Audio"} · Added {formatAdded(item.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close player"
                className="shrink-0 rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className={item.type === "video" ? "aspect-video w-full bg-background" : "h-56 w-full bg-background"}>
              <iframe
                src={drivePreviewUrl(item.drive_file_id)}
                title={item.title}
                allow="autoplay; fullscreen"
                allowFullScreen
                className="size-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
