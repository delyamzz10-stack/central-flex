export default function OfertasLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="h-4 w-32 animate-pulse rounded bg-hud-surface-2" />
      <div className="mt-2 h-9 w-64 animate-pulse rounded bg-hud-surface-2" />
      <div className="hud-card mt-6 grid gap-3 p-4 sm:grid-cols-3">
        <div className="h-10 animate-pulse rounded bg-hud-surface-2" />
        <div className="h-10 animate-pulse rounded bg-hud-surface-2" />
        <div className="h-10 animate-pulse rounded bg-hud-surface-2" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="hud-card h-24 animate-pulse bg-hud-surface-2"
          />
        ))}
      </div>
      <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="hud-card h-52 animate-pulse bg-hud-surface-2"
          />
        ))}
      </div>
    </div>
  );
}
