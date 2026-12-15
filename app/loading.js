export default function Loading() {
  return (
    <div className="container page" aria-busy="true" aria-live="polite">
      <div className="portal-skeleton">
        <span className="portal-skeleton-line w-40" />
        <span className="portal-skeleton-line w-70" />
        <div className="portal-skeleton-grid">
          <span className="portal-skeleton-card" />
          <span className="portal-skeleton-card" />
          <span className="portal-skeleton-card" />
        </div>
        <span className="portal-skeleton-line w-90" />
        <span className="portal-skeleton-line w-90" />
        <span className="portal-skeleton-line w-60" />
      </div>
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
