import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Logo } from "./Logo";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <motion.header
      className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-xl"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.600, ease: "easeOut" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" aria-label="RDX Player home" className="min-w-0">
          <Logo />
        </Link>
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      </div>
    </motion.header>
  );
}
