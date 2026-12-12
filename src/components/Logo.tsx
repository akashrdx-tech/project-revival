import { motion } from "framer-motion";

// RDX mark: a hexagon with a play triangle, plus the wordmark. Draws itself on page load.
export function Logo({ size = 44, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="logo-glow shrink-0"
        initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rdx-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--neon-red)" />
            <stop offset="1" stopColor="var(--neon-purple)" />
          </linearGradient>
        </defs>
        <motion.path
          d="M32 4 56.200 18v28L32 60 7.800 46V18Z"
          fill="none"
          stroke="url(#rdx-grad)"
          strokeWidth="3.500"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.100, ease: "easeInOut" }}
        />
        <motion.path
          d="M26 21 45 32 26 43Z"
          fill="url(#rdx-grad)"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.700, type: "spring", stiffness: 200, damping: 10 }}
          style={{ transformOrigin: "32px 32px" }}
        />
      </motion.svg>
      {showText ? (
        <motion.span
          className="font-display text-xl font-extrabold tracking-wider sm:text-2xl"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.350, duration: 0.500 }}
        >
          <span className="text-neon">RDX</span>{" "}
          <span className="font-semibold text-foreground">Player</span>
        </motion.span>
      ) : null}
    </span>
  );
}
