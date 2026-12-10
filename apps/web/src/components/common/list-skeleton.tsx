import { Skeleton } from '@/components/ui/skeleton';

interface ListSkeletonProps {
  loadingLabel?: string;
  rowCount?: number;
  columnCount?: number;
}

export default function ListSkeleton({
  loadingLabel = 'Loading...',
  rowCount = 5,
  columnCount = 5,
}: ListSkeletonProps) {
  const rows = Array.from({ length: rowCount }, (_, index) => index);
  const columns = Array.from(
    { length: Math.max(0, columnCount - 1) },
    (_, index) => index,
  );

  const gridTemplateColumns = `repeat(${columnCount}, minmax(0, 1fr))`;

  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{loadingLabel}</span>

      <div className="space-y-3 md:hidden">
        {rows.map((rowIndex) => (
          <div
            key={rowIndex}
            className="flex gap-4 rounded-xl border border-border p-4"
          >
            <Skeleton className="size-14 shrink-0 rounded-lg" />

            <div className="min-w-0 flex-1 space-y-3">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-border md:block">
        <div
          className="grid gap-4 border-b border-border bg-muted/40 p-4"
          style={{ gridTemplateColumns }}
        >
          {Array.from({ length: columnCount }, (_, columnIndex) => (
            <Skeleton key={columnIndex} className="h-4 w-20 max-w-full" />
          ))}
        </div>

        {rows.map((rowIndex) => (
          <div
            key={rowIndex}
            className="grid items-center gap-4 border-b border-border p-4 last:border-b-0"
            style={{ gridTemplateColumns }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Skeleton className="size-12 shrink-0 rounded-lg" />

              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-24 max-w-full" />
                <Skeleton className="h-3 w-16 max-w-full" />
              </div>
            </div>

            {columns.map((columnIndex) => (
              <Skeleton key={columnIndex} className="h-4 w-3/4 max-w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
