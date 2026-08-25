export function Skeleton({ className = '', lines, height = 'h-4' }) {
  if (lines) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={`skeleton ${height} ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
        ))}
      </div>
    )
  }
  return <div className={`skeleton ${height} ${className}`} />
}

export function CardSkeleton() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      </div>
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-5/6" />
    </div>
  )
}

export function ChatMessageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="skeleton h-10 w-48 rounded-2xl" />
      </div>
      <div className="flex gap-3">
        <div className="skeleton w-8 h-8 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-4 w-4/6" />
        </div>
      </div>
    </div>
  )
}

export default Skeleton
