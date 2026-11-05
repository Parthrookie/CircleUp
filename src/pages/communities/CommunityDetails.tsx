import { useParams, Link } from 'react-router-dom'
import { useCommunities } from '../../context/CommunityContext'
import { useEffect, useState } from 'react'

import CreatePost from '../../components/ui/CreatePost'
import PostCard from '../../components/ui/PostCard'
import Navigation from '../../components/layout/Navigation'

import type { Comment } from '../../types/comment'
import type { Post } from '../../data/posts'
import type { Community } from '../../types/community'

import { posts } from '../../data/posts'

import {
  Users,
  CalendarDays,
  ShieldCheck,
  ArrowLeft,
  Plus,
  MessageCircle,
  Sparkles,
  PenLine,
  X,
  Lock,
  Send,
  CheckCircle2,
} from 'lucide-react'

import { addActivity } from '../../utils/activity'

import {
  getCommunityById,
  updateCommunity,
} from '../../utils/communityStorage'

// Temporary identity until authentication is implemented.
const CURRENT_USER_ID = 'demo-user'
const CURRENT_USER_NAME = 'Alex Morgan'

// const CURRENT_USER_ID = 'test-user-2'
// const CURRENT_USER_NAME = 'Test User'

// --------------------------------------------------
// Helper: Format Community Creation Date
// --------------------------------------------------

function formatCreatedDate(date?: string) {
  if (!date) return ''

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return date
  }

  return parsedDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

// --------------------------------------------------
// Community Details Content
// --------------------------------------------------

function CommunityDetailsContent({
  communityId,
}: {
  communityId: string | undefined
}) {
  const {
    joinCommunity,
    leaveCommunity,
    isJoined,
  } = useCommunities()

  const numericId = Number(communityId)

  // Load predefined and user-created communities.
  const [community, setCommunity] = useState<Community | undefined>(
    () => getCommunityById(numericId),
  )

  const [showCreatePost, setShowCreatePost] = useState(false)
  const [editingPostId, setEditingPostId] = useState<number | null>(null)

  // --------------------------------------------------
  // Membership
  // --------------------------------------------------

  const contextJoined = community
    ? isJoined(community.id)
    : false

  const isOwner = community?.ownerId === CURRENT_USER_ID

  const isListedMember =
    community?.memberIds?.includes(CURRENT_USER_ID) ?? false

  const joined = contextJoined || isOwner || isListedMember

  const isPrivate = community?.privacy === 'private'

  const canViewDiscussions = !isPrivate || joined

  const existingRequest = community?.joinRequests?.some(
    (request) => request.userId === CURRENT_USER_ID,
  ) ?? false

  // --------------------------------------------------
  // Join / Leave / Request Access
  // --------------------------------------------------

  const handleCommunityMembership = () => {
    if (!community) return

    if (isPrivate) {
      // Private communities require approval.
      if (joined || existingRequest) return

      const updatedCommunity = updateCommunity(community.id, {
        joinRequests: [
          ...(community.joinRequests ?? []),
          {
            userId: CURRENT_USER_ID,
            name: CURRENT_USER_NAME,
            requestedAt: new Date().toISOString(),
          },
        ],
      })

      if (updatedCommunity) {
        setCommunity(updatedCommunity)
      }

      return
    }

    if (joined) {
      leaveCommunity(community.id)
    } else {
      joinCommunity(community.id)

      addActivity({
        type: 'joined',
        communityId: community.id,
        communityName: community.name,
      })
    }
  }

  // --------------------------------------------------
  // Comments - Local Storage
  // --------------------------------------------------

  const [communityComments, setCommunityComments] = useState<Comment[]>(() => {
    if (!communityId) return []

    try {
      const savedComments = localStorage.getItem(
        `circleUpComments-${communityId}`,
      )

      return savedComments
        ? JSON.parse(savedComments) as Comment[]
        : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    if (!communityId) return

    localStorage.setItem(
      `circleUpComments-${communityId}`,
      JSON.stringify(communityComments),
    )
  }, [communityComments, communityId])

  // --------------------------------------------------
  // Posts - Local Storage
  // --------------------------------------------------

  const [communityPosts, setCommunityPosts] = useState<Post[]>(() => {
    if (!communityId) return []

    const existingPosts = posts.filter(
      (post) => post.communityId === numericId,
    )

    try {
      const savedPosts = localStorage.getItem(
        `circleUpPosts-${communityId}`,
      )

      if (!savedPosts) return existingPosts

      const userPosts = JSON.parse(savedPosts) as Post[]

      return [
        ...userPosts,
        ...existingPosts.filter(
          (original) =>
            !userPosts.some((saved) => saved.id === original.id),
        ),
      ]
    } catch {
      return existingPosts
    }
  })

  useEffect(() => {
    if (!communityId) return

    const userPosts = communityPosts.filter(
      (post) => !posts.some((original) => original.id === post.id),
    )

    localStorage.setItem(
      `circleUpPosts-${communityId}`,
      JSON.stringify(userPosts),
    )
  }, [communityPosts, communityId])

  // --------------------------------------------------
  // Create Post
  // --------------------------------------------------

  const handleCreatePost = (newPost: {
    communityId: number
    title: string
    content: string
    tag: string
  }) => {
    if (!community || !joined) return

    const post: Post = {
      id: Date.now(),
      communityId: newPost.communityId,
      author: CURRENT_USER_NAME,
      avatar: 'AM',
      time: 'Just now',
      title: newPost.title,
      content: newPost.content,
      likes: 0,
      comments: 0,
      tag: newPost.tag,
    }

    setCommunityPosts((previousPosts) => [
      post,
      ...previousPosts,
    ])

    addActivity({
      type: 'post',
      postId: post.id,
      postTitle: post.title,
      communityId: community.id,
      communityName: community.name,
    })

    setShowCreatePost(false)
  }

  // --------------------------------------------------
  // Delete Post
  // --------------------------------------------------

  const handleDeletePost = (postId: number) => {
    setCommunityPosts((previousPosts) =>
      previousPosts.filter((post) => post.id !== postId),
    )
  }

  // --------------------------------------------------
  // Edit Post
  // --------------------------------------------------

  const handleEditPost = (postId: number) => {
    setShowCreatePost(false)
    setEditingPostId(postId)
  }

  // --------------------------------------------------
  // Update Post
  // --------------------------------------------------

  const handleUpdatePost = (updatedPost: {
    communityId: number
    title: string
    content: string
    tag: string
  }) => {
    if (editingPostId === null) return

    setCommunityPosts((previousPosts) =>
      previousPosts.map((post) =>
        post.id === editingPostId
          ? {
              ...post,
              title: updatedPost.title,
              content: updatedPost.content,
              tag: updatedPost.tag,
            }
          : post,
      ),
    )

    setEditingPostId(null)
  }

  // --------------------------------------------------
  // Add Comment
  // --------------------------------------------------

  const handleAddComment = (postId: number, content: string) => {
    if (!community) return

    const newComment: Comment = {
      id: Date.now(),
      postId,
      author: CURRENT_USER_NAME,
      avatar: 'AM',
      content,
      time: 'Just now',
    }

    setCommunityComments((previousComments) => [
      ...previousComments,
      newComment,
    ])

    const targetPost = communityPosts.find(
      (post) => post.id === postId,
    )

    addActivity({
      type: 'comment',
      postId,
      postTitle: targetPost?.title,
      communityId: community.id,
      communityName: community.name,
    })
  }

  const postToEdit = communityPosts.find(
    (post) => post.id === editingPostId,
  )

  // --------------------------------------------------
  // Community Not Found
  // --------------------------------------------------

  if (!community) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
        <Navigation />

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Users size={36} />
          </div>

          <h1 className="mt-6 text-3xl font-bold">
            Community Not Found
          </h1>

          <p className="mt-2 text-sm text-muted">
            The community you're looking for doesn't exist.
          </p>

          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <ArrowLeft size={17} />
            Back to Explore
          </Link>
        </div>
      </div>
    )
  }

  // --------------------------------------------------
  // Main UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-app-bg text-text">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        {/* Back Navigation */}

        <Link
          to="/explore"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft size={18} />
          Back to Explore
        </Link>

        {/* ==========================================
            COMMUNITY HERO
        ========================================== */}

        <section
          className="relative isolate overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-10 lg:p-12"
          style={{
            background:
              community.banner ??
              'linear-gradient(135deg, #635bdb, #312e81)',
          }}
        >
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            {/* Community Information */}

            <div className="max-w-3xl">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-4xl shadow-lg backdrop-blur">
                {community.icon}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
                  {community.category}
                </span>

                {isPrivate && (
                  <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    <Lock size={13} />
                    Private Community
                  </span>
                )}

                {!isPrivate && (
                  <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    <Users size={13} />
                    Public Community
                  </span>
                )}

                {joined && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-white">
                    <ShieldCheck size={13} />
                    Member
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                {community.name}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
                {community.description}
              </p>

              {/* Community Statistics */}

              <div className="mt-7 flex flex-wrap gap-5">
                <div className="flex items-center gap-2 text-sm text-white/90">
                  <Users size={18} />
                  <span>
                    <strong>{community.members}</strong> Members
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-white/90">
                  <MessageCircle size={18} />
                  <span>
                    <strong>
                      {canViewDiscussions ? communityPosts.length : 'Private'}
                    </strong>{' '}
                    Discussions
                  </span>
                </div>

                {community.createdAt && (
                  <div className="flex items-center gap-2 text-sm text-white/90">
                    <CalendarDays size={18} />
                    <span>
                      Created {formatCreatedDate(community.createdAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Membership Button */}

            <div className="shrink-0">
              {joined ? (
                <>
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
                    <ShieldCheck size={18} />
                    Joined Community
                  </div>

                  {!isOwner && (
                    <button
                      onClick={() => leaveCommunity(community.id)}
                      className="mt-3 w-full text-center text-xs font-medium text-white/70 transition hover:text-white"
                    >
                      Leave community
                    </button>
                  )}
                </>
              ) : existingRequest ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
                  <CheckCircle2 size={18} />
                  Request Sent
                </div>
              ) : (
                <button
                  onClick={handleCommunityMembership}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-purple-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-gray-100 sm:w-auto"
                >
                  {isPrivate ? (
                    <>
                      <Send size={18} />
                      Request to Join
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Join Community
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ==========================================
            MAIN CONTENT
        ========================================== */}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-3">

          {/* ==========================================
              DISCUSSION FEED
          ========================================== */}

          <section className="min-w-0 space-y-6 lg:col-span-2">

            {canViewDiscussions ? (
              <>
                {/* Feed Header */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <MessageCircle size={19} />
                      </div>

                      <h2 className="text-2xl font-bold">
                        Discussions
                      </h2>
                    </div>

                    <p className="mt-2 text-sm text-muted">
                      Connect, share ideas and learn from the community.
                    </p>
                  </div>

                  {/* Only members can create posts */}

                  {joined && (
                    <button
                      onClick={() => {
                        setEditingPostId(null)
                        setShowCreatePost((previous) => !previous)
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-hover"
                    >
                      {showCreatePost ? (
                        <>
                          <X size={17} />
                          Close
                        </>
                      ) : (
                        <>
                          <Plus size={18} />
                          Create Post
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Create Post Form */}

                {showCreatePost && joined && (
                  <div className="overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <PenLine size={18} />
                      </div>

                      <div>
                        <h3 className="font-bold">
                          Create a Discussion
                        </h3>

                        <p className="text-xs text-muted">
                          Share something with your community.
                        </p>
                      </div>
                    </div>

                    <CreatePost
                      communityId={numericId}
                      onSubmit={handleCreatePost}
                      onClose={() => setShowCreatePost(false)}
                    />
                  </div>
                )}

                {/* Edit Post Form */}

                {postToEdit && (
                  <div className="overflow-hidden rounded-2xl border border-primary/30 bg-surface p-4 shadow-sm sm:p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <PenLine size={18} />
                      </div>

                      <div>
                        <h3 className="font-bold">
                          Edit Discussion
                        </h3>

                        <p className="text-xs text-muted">
                          Update your discussion details.
                        </p>
                      </div>
                    </div>

                    <CreatePost
                      key={postToEdit.id}
                      communityId={numericId}
                      initialPost={postToEdit}
                      onSubmit={handleUpdatePost}
                      onClose={() => setEditingPostId(null)}
                    />
                  </div>
                )}

                {/* Discussion Count */}

                <div className="flex items-center justify-between border-b border-border pb-3">
                  <p className="text-sm font-semibold text-text">
                    All Discussions
                  </p>

                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    {communityPosts.length} Posts
                  </span>
                </div>

                {/* Post Feed */}

                {communityPosts.length > 0 ? (
                  <div className="space-y-6">
                    {communityPosts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        onDelete={handleDeletePost}
                        onEdit={handleEditPost}
                        comments={communityComments.filter(
                          (comment) => comment.postId === post.id,
                        )}
                        onAddComment={handleAddComment}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-14 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Sparkles size={30} />
                    </div>

                    <h3 className="mt-5 text-xl font-bold">
                      No discussions yet
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                      This community is waiting for its first conversation.
                      Share your thoughts and get things started!
                    </p>

                    {joined && (
                      <button
                        onClick={() => setShowCreatePost(true)}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                      >
                        <Plus size={17} />
                        Start a Discussion
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* Private Community Locked State */

              <div className="rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                  <Lock size={34} />
                </div>

                <h2 className="mt-6 text-2xl font-bold">
                  This Community is Private
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                  Discussions and posts are visible only to approved members.
                  Request to join this community to participate in conversations
                  and connect with its members.
                </p>

                {existingRequest ? (
                  <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-600">
                    <CheckCircle2 size={18} />
                    Your request is pending
                  </div>
                ) : (
                  <button
                    onClick={handleCommunityMembership}
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-hover"
                  >
                    <Send size={17} />
                    Request to Join
                  </button>
                )}
              </div>
            )}
          </section>

          {/* ==========================================
              COMMUNITY SIDEBAR
          ========================================== */}

          <aside className="space-y-6">

            {/* About Community */}

            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users size={19} />
                </div>

                <h3 className="text-lg font-bold">
                  About Community
                </h3>
              </div>

              <p className="mt-4 text-sm leading-7 text-muted">
                {community.description}
              </p>

              <div className="mt-5 space-y-4 border-t border-border pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Members</span>
                  <span className="font-semibold text-text">
                    {community.members}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Discussions</span>
                  <span className="font-semibold text-text">
                    {canViewDiscussions ? communityPosts.length : 'Private'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Category</span>
                  <span className="font-semibold text-text">
                    {community.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Privacy</span>
                  <span className="font-semibold text-text">
                    {isPrivate ? 'Private' : 'Public'}
                  </span>
                </div>

                {community.createdAt && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Created</span>
                    <span className="font-semibold text-text">
                      {formatCreatedDate(community.createdAt)}
                    </span>
                  </div>
                )}

                {community.ownerName && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Created by</span>
                    <span className="font-semibold text-text">
                      {community.ownerName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Community Rules */}

            {community.rules && community.rules.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck size={19} />
                  </div>

                  <h3 className="text-lg font-bold">
                    Community Rules
                  </h3>
                </div>

                <ol className="mt-5 space-y-4">
                  {community.rules.map((rule, index) => (
                    <li
                      key={index}
                      className="flex gap-3 text-sm leading-relaxed text-muted"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>

                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Moderators */}

            {community.moderators && community.moderators.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck size={19} />
                  </div>

                  <h3 className="text-lg font-bold">
                    Moderators
                  </h3>
                </div>

                <div className="mt-5 space-y-4">
                  {community.moderators.map((moderator) => (
                    <div
                      key={moderator}
                      className="flex items-center gap-3"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/10 bg-primary/10 font-bold text-primary">
                        {moderator.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-text">
                          {moderator}
                        </p>

                        <p className="mt-0.5 text-xs text-muted">
                          Community Moderator
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}

// --------------------------------------------------
// Main Component
// --------------------------------------------------

function CommunityDetails() {
  const { id } = useParams<{ id: string }>()

  return (
    <CommunityDetailsContent
      key={id}
      communityId={id}
    />
  )
}

export default CommunityDetails