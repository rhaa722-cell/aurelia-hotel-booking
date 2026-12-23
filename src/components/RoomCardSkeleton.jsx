export default function RoomCardSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden" aria-hidden="true">
      <div className="h-48 bg-stone-200 dark:bg-stone-800" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-4 w-1/2 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-5 w-1/3 rounded bg-stone-200 dark:bg-stone-800" />
      </div>
    </div>
  )
}
