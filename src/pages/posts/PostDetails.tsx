import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Clock3,
  Sparkles,
  Check,
  Bookmark,
} from 'lucide-react'

import { useState, useEffect, useRef } from 'react'

import Navigation from '../../components/layout/Navigation'
import CommentSection from '../../components/ui/CommentSection'

import { posts } from '../../data/posts'
import type { Post } from '../../data/posts'
import type { Comment } from '../../types/comment'

import {
  addActivity,
  removeLikeActivity,
  getSavedPosts,
  toggleSavedPost,
} from '../../utils/activity'

function PostDetails() {
  const { id } = useParams<{ id: string }>()

  // Find predefined post first
  let post = posts.find(
    (item) => item.id === Number(id),
  )

  // Search user-created posts in Local Storage
  if (!post) {
    const storageKeys = Object.keys(localStorage).filter(
      (key) => key.startsWith('circleUpPosts-'),
    )

    for (const key of storageKeys) {
      try {
        const savedPosts = JSON.parse(
          localStorage.getItem(key) || '[]',
        ) as Post[]

        post = savedPosts.find(
          (item) => item.id === Number(id),
        )

        if (post) break
      } catch {
        continue
      }
    }
  }

  // Comments: Load immediately from Local Storage
  const [communityComments, setCommunityComments] =
    useState<Comment[]>(() => {
      if (!post) return []

      try {
        const savedComments = localStorage.getItem(
          `circleUpComments-${post.communityId}`,
        )

        return savedComments
          ? (JSON.parse(savedComments) as Comment[])
          : []
      } catch {
        return []
      }
    })

  // Like state
  const [isLiked, setIsLiked] = useState(() => {
    if (!post) return false

    return (
      localStorage.getItem(`circleUpLiked-${post.id}`) === 'true'
    )
  })

  // Bookmark state
  const [isSaved, setIsSaved] = useState(() => {
    if (!post) return false

    return getSavedPosts().includes(post.id)
  })

  // Share feedback
  const [isCopied, setIsCopied] = useState(false)

  // Comments section reference
  const commentsRef = useRef<HTMLDivElement>(null)

  // Save comments
  useEffect(() => {
    if (!post) return

    localStorage.setItem(
      `circleUpComments-${post.communityId}`,
      JSON.stringify(communityComments),
    )
  }, [communityComments, post?.communityId])

  // Save like state
  useEffect(() => {
    if (!post) return

    localStorage.setItem(
      `circleUpLiked-${post.id}`,
      String(isLiked),
    )
  }, [isLiked, post?.id])

  // Add comment
  const handleAddComment = (content: string) => {
    if (!post) return

    const newComment: Comment = {
      id: Date.now(),
      postId: post.id,
      author: 'Alex Morgan',
      avatar: 'AM',
      content,
      time: 'Just now',
    }

    setCommunityComments((previousComments) => [
      ...previousComments,
      newComment,
    ])

    // Record comment activity
    addActivity({
      type: 'comment',
      postId: post.id,
      postTitle: post.title,
      communityId: post.communityId,
    })
  }

  // Toggle like
 const handleLike = () => {
  if (!post) return

  const newLikedState = !isLiked

  setIsLiked(newLikedState)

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
  if (!post) return

  const updatedPosts = toggleSavedPost(post.id)

  setIsSaved(updatedPosts.includes(post.id))
}

  // Scroll to comments
  const handleCommentClick = () => {
    commentsRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  // Share post
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        window.location.href,
      )

      setIsCopied(true)

      setTimeout(() => {
        setIsCopied(false)
      }, 2000)
    } catch {
      alert('Unable to copy the link. Please copy it manually.')
    }
  }

  // Post not found
  if (!post) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
        <Navigation />

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
            <MessageCircle
              size={36}
              className="text-primary"
            />
          </div>

          <h1 className="text-3xl font-bold">
            Post Not Found
          </h1>

          <p className="mt-3 max-w-md text-sm text-muted">
            This post may have been deleted or is no longer available.
          </p>

          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft size={17} />
            Back to Explore
          </Link>
        </div>
      </div>
    )
  }

  const filteredComments = communityComments.filter(
    (comment) => comment.postId === post.id,
  )

  const likeCount = post.likes + (isLiked ? 1 : 0)

  return (
    <div className="min-h-screen bg-app-bg text-text">
      <Navigation />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">

        {/* Back Navigation */}
        <Link
          to={`/community/${post.communityId}`}
          className="group mb-7 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft
            size={18}
            className="transition group-hover:-translate-x-1"
          />
          Back to Community
        </Link>

        {/* Post Card */}
        <article className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition-shadow duration-300 hover:shadow-lg">

          {/* Decorative Top Border */}
          <div className="h-1 w-full bg-gradient-to-r from-primary/30 via-primary to-primary/30" />

          <div className="p-5 sm:p-8">

            {/* Author Header */}
            <div className="flex items-center justify-between gap-3">

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/30 to-primary/5 text-xl font-bold ring-2 ring-primary/10">
                  {post.avatar}
                </div>

                <div className="min-w-0">

                  <div className="flex flex-wrap items-center gap-2">

                    <h3 className="truncate font-bold text-text">
                      {post.author}
                    </h3>

                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary">
                      MEMBER
                    </span>

                  </div>

                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <Clock3 size={12} />
                    <span>{post.time}</span>
                  </div>

                </div>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary sm:flex">
                <Sparkles size={13} />
                Community Post
              </div>

            </div>

            {/* Post Content */}
            <div className="mt-7 border-t border-border pt-6">

              <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                {post.tag}
              </span>

              <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-text sm:text-3xl lg:text-4xl">
                {post.title}
              </h1>

              <div className="mt-6">
                <p className="whitespace-pre-wrap text-[15px] leading-8 text-text/80 sm:text-base">
                  {post.content}
                </p>
              </div>

            </div>

            {/* Engagement Bar */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">

              <div className="flex flex-wrap items-center gap-2 sm:gap-4">

                {/* Like Button */}
                <button
                  onClick={handleLike}
                  aria-label={isLiked ? 'Unlike post' : 'Like post'}
                  aria-pressed={isLiked}
                  className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isLiked
                      ? 'bg-red-500/10 text-red-500'
                      : 'text-muted hover:bg-red-500/10 hover:text-red-500'
                  }`}
                >
                  <Heart
                    size={19}
                    fill={isLiked ? 'currentColor' : 'none'}
                    className="transition group-hover:scale-110"
                  />

                  <span>{likeCount}</span>
                </button>

                {/* Comment Button */}
                <button
                  onClick={handleCommentClick}
                  className="group flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition hover:bg-primary/10 hover:text-primary"
                >
                  <MessageCircle
                    size={19}
                    className="transition group-hover:scale-110"
                  />

                  <span>
                    {filteredComments.length}
                  </span>
                </button>

                {/* Bookmark Button */}
                <button
                  onClick={handleBookmark}
                  aria-label={isSaved ? 'Remove bookmark' : 'Bookmark post'}
                  aria-pressed={isSaved}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isSaved
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted hover:bg-primary/10 hover:text-primary'
                  }`}
                >
                  <Bookmark
                    size={19}
                    fill={isSaved ? 'currentColor' : 'none'}
                  />

                  <span>
                    {isSaved ? 'Saved' : 'Save'}
                  </span>
                </button>

              </div>

              {/* Share Button */}
              <button
                onClick={handleShare}
                className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-muted transition hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
              >
                {isCopied ? (
                  <Check size={17} />
                ) : (
                  <Share2 size={17} />
                )}

                <span>
                  {isCopied ? 'Copied!' : 'Share'}
                </span>
              </button>

            </div>

          </div>
        </article>

        {/* Comments Section */}
        <section
          ref={commentsRef}
          className="mt-8 scroll-mt-24 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-8"
        >

          <div className="mb-6 flex items-center justify-between">

            <div>
              <h2 className="text-xl font-bold text-text sm:text-2xl">
                Discussion
              </h2>

              <p className="mt-1 text-sm text-muted">
                Share your thoughts with the community.
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MessageCircle size={21} />
            </div>

          </div>

          <CommentSection
            postId={post.id}
            comments={filteredComments}
            onAddComment={handleAddComment}
          />

        </section>

      </main>
    </div>
  )
}

export default PostDetails