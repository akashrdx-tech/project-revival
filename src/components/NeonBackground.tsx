// Decorative moving glow and drifting particles behind every page. Positions are fixed
// numbers (no randomness) so the server and browser render the same markup.
const PARTICLES = [
  [6, 18, 9], [14, 72, 13], [22, 40, 11], [31, 88, 15], [38, 12, 10], [46, 58, 14],
  [53, 30, 12], [61, 80, 16], [68, 8, 9], [74, 50, 13], [82, 26, 11], [89, 68, 15],
  [95, 42, 10], [27, 60, 17], [58, 94, 12], [78, 90, 14],
] as const;

export function NeonBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="neon-blob neon-blob-red" />
      <div className="neon-blob neon-blob-purple" />
      <div className="neon-grid absolute inset-0" />
      {PARTICLES.map(([left, top, duration], i) => (
        <span
          key={i}
          className="neon-particle"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            animationDuration: `${duration}s`,
            animationDelay: `${-(i * 1.300)}s`,
          }}
        />
      ))}
    </div>
  );
}
