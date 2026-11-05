import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Trash2,
  Pencil,
  Bookmark,
} from 'lucide-react'

import type { Post } from '../../data/posts'
import type { Comment } from '../../types/comment'
import CommentSection from './CommentSection'

import {
  addActivity,
  removeLikeActivity,
  getSavedPosts,
  toggleSavedPost,
} from '../../utils/activity'

interface PostCardProps {
  post: Post
  onDelete?: (postId: number) => void
  onEdit?: (postId: number) => void
  comments: Comment[]
  onAddComment: (postId: number, content: string) => void
}

function PostCard({
  post,
  onDelete,
  onEdit,
  comments,
  onAddComment,
}: PostCardProps) {

  // Persistent like state
  const [liked, setLiked] = useState(
    () =>
      localStorage.getItem(`circleUpLiked-${post.id}`) === 'true',
  )

  // Persistent bookmark state
  const [saved, setSaved] = useState(
    () => getSavedPosts().includes(post.id),
  )

  const [showComments, setShowComments] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  // Toggle like
  const handleLike = () => {
    const newLikedState = !liked

    setLiked(newLikedState)

    localStorage.setItem(
      `circleUpLiked-${post.id}`,
      String(newLikedState),
    )

    if (newLikedState) {
      addActivity({
        type: 'like',
        postId: post.id,
        postTitle: post.title,
        communityId: post.communityId,
      })
    } else {
      removeLikeActivity(post.id)
    }
  }

  // Toggle bookmark
  const handleBookmark = () => {
    const updatedPosts = toggleSavedPost(post.id)

    setSaved(updatedPosts.includes(post.id))
  }

  // Share post
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/post/${post.id}`,
      )

      setIsCopied(true)

      setTimeout(() => {
        setIsCopied(false)
      }, 2000)
    } catch {
      alert('Unable to copy the link. Please copy it manually.')
    }
  }

  return (
   <article className="group rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 sm:p-6">

      {/* Author Information */}
      {/* Author Information */}
<div className="flex items-center justify-between">
  <div className="flex min-w-0 items-center gap-3">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-primary/10 bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-xl transition-transform duration-300 group-hover:scale-105">
      {post.avatar}
    </div>

    <div className="min-w-0">
      <h3 className="truncate text-sm font-bold text-text sm:text-base">
        {post.author}
      </h3>

      <p className="mt-0.5 text-xs text-muted">
        {post.time}
      </p>
    </div>
  </div>

  <button
    className="rounded-xl p-2 text-muted transition-all hover:bg-primary/10 hover:text-primary"
    aria-label="More options"
  >
    <MoreHorizontal size={20} />
  </button>
</div>

      
      {/* Post Content */}
<div className="mt-5">
  <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
    {post.tag}
  </span>

  <Link
    to={`/post/${post.id}`}
    className="mt-4 block text-lg font-bold leading-snug tracking-tight text-text transition-colors duration-200 hover:text-primary sm:text-xl"
  >
    {post.title}
  </Link>

  <p className="mt-3 text-sm leading-7 text-muted">
    {post.content}
  </p>
</div>
      {/* Post Actions */}
     {/* Post Actions */}
<div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4 sm:gap-3">

  {/* Like Button */}
  <button
    onClick={handleLike}
    aria-label={liked ? 'Unlike post' : 'Like post'}
    aria-pressed={liked}
    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
      liked
        ? 'bg-red-500/10 text-red-500'
        : 'text-muted hover:bg-red-500/10 hover:text-red-500'
    }`}
  >
    <Heart
      size={18}
      fill={liked ? 'currentColor' : 'none'}
    />
    {post.likes + (liked ? 1 : 0)}
  </button>

  {/* Comment Button */}
  <button
    onClick={() => setShowComments((previous) => !previous)}
    aria-expanded={showComments}
    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
      showComments
        ? 'bg-primary/10 text-primary'
        : 'text-muted hover:bg-primary/10 hover:text-primary'
    }`}
  >
    <MessageCircle size={18} />
    {comments.length}
  </button>

  {/* Bookmark Button */}
  <button
    onClick={handleBookmark}
    aria-label={saved ? 'Remove bookmark' : 'Bookmark post'}
    aria-pressed={saved}
    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
      saved
        ? 'bg-primary/10 text-primary'
        : 'text-muted hover:bg-primary/10 hover:text-primary'
    }`}
  >
    <Bookmark
      size={18}
      fill={saved ? 'currentColor' : 'none'}
    />
    <span className="hidden sm:inline">
      {saved ? 'Saved' : 'Save'}
    </span>
  </button>

  {/* Share Button */}
  <button
    onClick={handleShare}
    className="ml-auto flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition-all duration-200 hover:bg-primary/10 hover:text-primary"
  >
    <Share2 size={18} />
    <span>{isCopied ? 'Copied!' : 'Share'}</span>
  </button>

  {/* Edit Button */}
  {onEdit && (
    <button
      onClick={() => onEdit(post.id)}
      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-blue-500 transition hover:bg-blue-500/10"
    >
      <Pencil size={18} />
      <span>Edit</span>
    </button>
  )}

  {/* Delete Button */}
  {onDelete && (
    <button
      onClick={() => onDelete(post.id)}
      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
    >
      <Trash2 size={18} />
      <span>Delete</span>
    </button>
  )}

</div>

      {/* Comments Section */}
      {showComments && (
        <CommentSection
          postId={post.id}
          comments={comments}
          onAddComment={(content) =>
            onAddComment(post.id, content)
          }
        />
      )}

    </article>
  )
}

export default PostCard