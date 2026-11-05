function PostSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">

      {/* Author */}
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-border" />

        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded bg-border" />
          <div className="h-2.5 w-20 rounded bg-border" />
        </div>

        <div className="h-7 w-7 rounded-lg bg-border" />
      </div>

      {/* Post Content */}
      <div className="mt-5 space-y-3">
        <div className="h-5 w-3/4 rounded bg-border" />
        <div className="h-3 w-full rounded bg-border" />
        <div className="h-3 w-5/6 rounded bg-border" />
        <div className="h-3 w-2/3 rounded bg-border" />
      </div>

      {/* Post Tag */}
      <div className="mt-5 h-6 w-24 rounded-full bg-border" />

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
        <div className="flex gap-5">
          <div className="h-5 w-14 rounded bg-border" />
          <div className="h-5 w-14 rounded bg-border" />
        </div>

        <div className="h-5 w-20 rounded bg-border" />
      </div>

    </div>
  )
}

export default PostSkeleton