interface ProductGridSkeletonProps {
  count?: number;
  gridClassName?: string;
}

/** Placeholder cards shown while the catalog loads, so the grid doesn't pop in from nothing. */
export default function ProductGridSkeleton({
  count = 6,
  gridClassName = "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6",
}: ProductGridSkeletonProps) {
  return (
    <div className={gridClassName} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="card-sticker animate-pulse"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="mb-4 aspect-square rounded-lg bg-gray-100" />
          <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-gray-200" />
          <div className="mb-2 h-5 w-3/4 rounded bg-gray-200" />
          <div className="mb-3 h-4 w-1/3 rounded bg-gray-100" />
          <div className="h-6 w-1/4 rounded bg-gray-200" />
          <div className="mt-4 flex gap-2">
            <div className="h-10 flex-1 rounded-lg bg-gray-100" />
            <div className="h-10 flex-1 rounded-lg bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
