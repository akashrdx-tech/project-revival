import { useState, type FormEvent } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { adminLogin, getAdminStatus } from "@/lib/media.functions";

export const Route = createFileRoute("/admin/login")({
  beforeLoad: async () => {
    const { isAdmin } = await getAdminStatus();
    if (isAdmin) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [
      { title: "Admin sign in — RDX Player" },
      { name: "description", content: "Sign in to manage RDX Player media." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin sign in — RDX Player" },
      { property: "og:description", content: "Sign in to manage RDX Player media." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const login = useServerFn(adminLogin);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (result) => {
      if (result.ok) void navigate({ to: "/admin" });
      else setError("Wrong username or password.");
    },
    onError: () => setError("Sign in failed. Please try again."),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    mutation.mutate({ data: { username, password } });
  }

  const field =
    "mt-1.5 w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-3 focus:ring-ring/40";

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <motion.div
        className="glow-strong w-full max-w-sm rounded-2xl border border-border bg-card/90 p-7 backdrop-blur-xl"
        initial={{ opacity: 0, y: 30, scale: 0.960 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 20 }}
      >
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center font-display text-lg font-bold">Admin sign in</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Username
            <input
              className={field}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              className={field}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error ? (
            <motion.p
              role="alert"
              className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
            >
              {error}
            </motion.p>
          ) : null}
          <motion.button
            type="submit"
            disabled={mutation.isPending}
            className="bg-neon w-full rounded-lg py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            whileHover={{ scale: 1.020 }}
            whileTap={{ scale: 0.970 }}
          >
            {mutation.isPending ? "Signing in…" : "Sign in"}
          </motion.button>
        </form>
        <p className="mt-5 text-center text-sm">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            ← Back to the player
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
