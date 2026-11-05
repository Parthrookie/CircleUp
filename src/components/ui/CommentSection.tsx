import { useState } from 'react'
import {
  Send,
  MessageCircle,
  Sparkles,
  CornerDownRight,
} from 'lucide-react'

import type { Comment } from '../../types/comment'

interface CommentSectionProps {
  postId: number
  comments: Comment[]
  onAddComment: (content: string) => void
}

function CommentSection({
  postId,
  comments,
  onAddComment,
}: CommentSectionProps) {
  const [newComment, setNewComment] = useState('')

  const MAX_LENGTH = 500

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    const trimmedComment = newComment.trim()

    if (!trimmedComment) return

    onAddComment(trimmedComment)
    setNewComment('')
  }

  return (
   <div
  className="mt-6 border-t border-border pt-6"
  data-post-id={postId}
>

     {/* Comment Header */}
<div className="mb-5 flex items-center justify-between gap-3">
  <div className="flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
      <MessageCircle size={19} />
    </div>

    <div>
      <h3 className="text-base font-bold tracking-tight text-text">
        Conversation
      </h3>

      <p className="mt-0.5 text-xs text-muted">
        Share your thoughts with the community
      </p>
    </div>
  </div>

  <span className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
    {comments.length}
  </span>
</div>

      {/* Add Comment Form */}
      <form
        onSubmit={handleSubmit}
       className="rounded-2xl border border-border bg-app-bg/40 p-4 shadow-sm transition-all duration-200 focus-within:border-primary/40 focus-within:bg-surface focus-within:shadow-md focus-within:shadow-primary/5 sm:p-5"
      >

        <div className="flex gap-3">

          {/* User Avatar */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 text-xs font-bold text-primary ring-1 ring-primary/10">
            AM
          </div>

          {/* Input Area */}
          <div className="min-w-0 flex-1">

            <textarea
              value={newComment}
              onChange={(event) =>
                setNewComment(event.target.value.slice(0, MAX_LENGTH))
              }
              placeholder="Share your thoughts with the community..."
              maxLength={MAX_LENGTH}
              rows={3}
              className="w-full resize-none bg-transparent text-sm leading-6 text-text outline-none placeholder:text-muted/70"
            />

            {/* Input Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3">

              <span className="text-xs text-muted">
                {newComment.length}/{MAX_LENGTH}
              </span>

              <button
                type="submit"
                disabled={!newComment.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                <Send size={14} />
                Post Comment
              </button>

            </div>

          </div>

        </div>

      </form>

      {/* Comments List */}
      <div className="mt-7 space-y-5">

        {comments.length === 0 ? (

          /* Empty Comments State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-app-bg/30 px-5 py-10 text-center">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles size={25} />
            </div>

            <h4 className="font-semibold text-text">
              Start the conversation!
            </h4>

            <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
              There are no comments yet. Share your thoughts and be the first to join this discussion.
            </p>

          </div>

        ) : (

          comments.map((comment, index) => (

            <div
              key={comment.id}
              className="group flex gap-3"
            >

              {/* Comment Avatar */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-bold text-primary ring-1 ring-primary/10">
                {comment.avatar}
              </div>

              {/* Comment Content */}
              <div className="min-w-0 flex-1">

                <div className="rounded-2xl border border-border/80 bg-app-bg/50 px-4 py-4 transition-all duration-200 hover:border-primary/30 hover:bg-surface hover:shadow-sm">

                  {/* Author and Timestamp */}
                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <span className="text-sm font-bold text-text">
                      {comment.author}
                    </span>

                    <span className="text-[11px] font-medium text-muted">
                      {comment.time}
                    </span>

                  </div>

                  {/* Comment Text */}
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-text/80">
                    {comment.content}
                  </p>

                </div>

                {/* Comment Footer */}
                <div className="mt-2 ml-2 flex items-center gap-2 text-[11px] text-muted">

                  <CornerDownRight size={13} />

                  <span>
                    Comment #{index + 1}
                  </span>

                </div>

              </div>

            </div>

          ))

        )}

      </div>

    </div>
  )
}

export default CommentSection