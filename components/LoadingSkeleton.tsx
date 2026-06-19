export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-1.5">
          <div className="h-4 bg-gray-200 rounded w-28" />
          <div className="h-3 bg-gray-200 rounded w-14" />
        </div>
      </div>
      <div className="space-y-2 mt-3">
        <div className="h-3 bg-gray-200 rounded w-32" />
        <div className="h-3 bg-gray-200 rounded w-24" />
        <div className="h-3 bg-gray-200 rounded w-28" />
      </div>
      <div className="mt-4 h-8 bg-gray-200 rounded-lg" />
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 animate-pulse">
      <div className="h-3 bg-gray-200 rounded w-20 mb-3" />
      <div className="h-8 bg-gray-200 rounded w-12" />
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 animate-pulse">
      <div className="flex-1 space-y-1">
        <div className="h-3.5 bg-gray-200 rounded w-32" />
        <div className="h-3 bg-gray-200 rounded w-16" />
      </div>
      <div className="flex gap-2">
        <div className="h-7 bg-gray-200 rounded-lg w-16" />
        <div className="h-7 bg-gray-200 rounded-lg w-16" />
        <div className="h-7 bg-gray-200 rounded-lg w-16" />
        <div className="h-7 bg-gray-200 rounded-lg w-16" />
      </div>
    </div>
  );
}
