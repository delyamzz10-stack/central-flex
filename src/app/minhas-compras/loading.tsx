export default function MinhasComprasLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="h-4 w-32 animate-pulse rounded bg-hud-surface-2" />
      <div className="mt-2 h-9 w-56 animate-pulse rounded bg-hud-surface-2" />
      <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="hud-card h-24 animate-pulse bg-hud-surface-2"
          />
        ))}
      </div>
      <div className="hud-card mt-6 h-64 animate-pulse bg-hud-surface-2" />
    </div>
  );
}
