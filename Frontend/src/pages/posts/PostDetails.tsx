import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Clock3,
  Sparkles,
  Check,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";

import { useState, useEffect, useRef } from "react";


import CommentSection from "../../components/ui/CommentSection";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";

import { useAuth } from "../../context/AuthContext";

import { getPostById, likePost, unlikePost } from "../../services/postService";

import { getPostComments } from "../../services/commentService";
import { usePostComments } from "../../hooks/Comment/usePostComments";

import { addActivity, removeLikeActivity } from "../../utils/activity";

import usePostBookmark from "../../hooks/Post/usePostBookmark";

function PostDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState<ApiPost | null>(null);
  const [comments, setComments] = useState<ApiComment[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isLiking, setIsLiking] = useState(false);

  const [isCopied, setIsCopied] = useState(false);

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  const { isBookmarked, isSaving, toggleBookmark } = usePostBookmark(
    post?._id ?? "",
    post?.isBookmarked ?? false,
  );

  const commentsRef = useRef<HTMLDivElement>(null);

  // Load post and its comments from backend
  useEffect(() => {
    if (!id) {
      setError("Invalid post ID.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    const loadPost = async () => {
      setIsLoading(true);
      setError("");

      try {
        const postResponse = await getPostById(id);

        if (!isMounted) return;

        setPost(postResponse.post);
        setActiveMediaIndex(0);

        try {
          const commentsResponse = await getPostComments(id);

          if (isMounted) {
            setComments(commentsResponse.comments);
          }
        } catch (commentError) {
          console.error("Unable to load comments:", commentError);

          if (isMounted) {
            setComments([]);
          }
        }
      } catch (loadError) {
        console.error("Unable to load post:", loadError);

        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load this post.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPost();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Media carousel
  const mediaItems = post?.media ?? [];
  const currentMedia = mediaItems[activeMediaIndex];

  const goToPreviousMedia = () => {
    setActiveMediaIndex((current) =>
      current === 0 ? mediaItems.length - 1 : current - 1,
    );
  };

  const goToNextMedia = () => {
    setActiveMediaIndex((current) =>
      current === mediaItems.length - 1 ? 0 : current + 1,
    );
  };

  const openMediaViewer = () => {
    if (!post || !currentMedia) return;

    navigate(`/post/${post._id}/media/${activeMediaIndex}`);
  };

  // Determine whether current user liked the post
  const likes = Array.isArray(post?.likes) ? post.likes : [];

  const isLiked = Boolean(
    user &&
    likes.some((like) => {
      const likeId =
        typeof like === "string"
          ? like
          : (like as unknown as { _id?: string })._id;

      return String(likeId) === String(user.id);
    }),
  );

  const likeCount = likes.length;

  // Format post date
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Get author initials
  const getInitials = (name?: string) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  // Toggle like through backend
  const handleLike = async () => {
    if (!post || !user || isLiking) return;

    setIsLiking(true);

    const previousLikes = Array.isArray(post.likes) ? [...post.likes] : [];

    const previouslyLiked = previousLikes.some((like) => {
      const likeId =
        typeof like === "string"
          ? like
          : (like as unknown as { _id?: string })._id;

      return String(likeId) === String(user.id);
    });

    // Optimistic update
    setPost((current) => {
      if (!current) return current;

      const currentLikes = Array.isArray(current.likes) ? current.likes : [];

      return {
        ...current,
        likes: previouslyLiked
          ? currentLikes.filter((like) => {
              const likeId =
                typeof like === "string"
                  ? like
                  : (like as unknown as { _id?: string })._id;

              return String(likeId) !== String(user.id);
            })
          : [...currentLikes, user.id],
      };
    });

    try {
      const response = previouslyLiked
        ? await unlikePost(post._id)
        : await likePost(post._id);

      // Synchronize the like state with backend response
      setPost((current) => {
        if (!current) return current;

        const currentLikes = Array.isArray(current.likes) ? current.likes : [];

        const updatedLikes = response.isLiked
          ? currentLikes.some((like) => {
              const likeId =
                typeof like === "string"
                  ? like
                  : (like as unknown as { _id?: string })._id;

              return String(likeId) === String(user.id);
            })
            ? currentLikes
            : [...currentLikes, user.id]
          : currentLikes.filter((like) => {
              const likeId =
                typeof like === "string"
                  ? like
                  : (like as unknown as { _id?: string })._id;

              return String(likeId) !== String(user.id);
            });

        return {
          ...current,
          likes: updatedLikes,
        };
      });

      if (response.isLiked) {
        addActivity({
          type: "like",
          postId: post._id,
          postTitle: post.title,
          communityId: post.community._id,
          communityName: post.community.name,
        });
      } else {
        removeLikeActivity(post._id);
      }
    } catch (likeError) {
      // Restore previous state if request fails
      setPost((current) =>
        current ? { ...current, likes: previousLikes } : current,
      );

      console.error("Unable to update post like:", likeError);

      alert(
        likeError instanceof Error
          ? likeError.message
          : "Unable to update like. Please try again.",
      );
    } finally {
      setIsLiking(false);
    }
  };

  // Scroll to comments
  const handleCommentClick = () => {
    commentsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Share post
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);

      setIsCopied(true);

      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch {
      alert("Unable to copy the link. Please copy it manually.");
    }
  };

  const {
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    handleToggleCommentLike,
  } = usePostComments({
    getPost: (postId) => (post?._id === postId ? post : undefined),

    updateComments: (_postId, updater) => {
      setComments((previous) => updater(previous));
    },

    updateCommentCount: (_postId, difference) => {
      setPost((previous) =>
        previous
          ? {
              ...previous,
              commentCount: Math.max(
                0,
                (previous.commentCount ?? comments.length) + difference,
              ),
            }
          : previous,
      );
    },
  });

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
       

        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        </div>
      </div>
    );
  }

  // Post not found or loading error
  if (!post || error) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
        

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
            <MessageCircle size={36} className="text-primary" />
          </div>

          <h1 className="text-3xl font-bold">Post Not Found</h1>

          <p className="mt-3 max-w-md text-sm text-muted">
            {error ||
              "This post may have been deleted or is no longer available."}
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
    );
  }

  return (
    <div className="min-h-screen bg-app-bg text-text">
      

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Back Navigation */}
        <Link
          to={`/community/${post.community._id}`}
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
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/30 to-primary/5 text-xl font-bold ring-2 ring-primary/10">
                  {post.author.avatar ? (
                    <img
                      src={post.author.avatar}
                      alt={post.author.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(post.author.name)
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-bold text-text">
                      {post.author.name}
                    </h3>

                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary">
                      MEMBER
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <Clock3 size={12} />
                    <span>{formatDate(post.createdAt)}</span>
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
              {post.tag && (
                <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                  {post.tag}
                </span>
              )}

              <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-text sm:text-3xl lg:text-4xl">
                {post.title}
              </h1>

              <div className="mt-6">
                <p className="whitespace-pre-wrap break-words text-[15px] leading-8 text-text/80 sm:text-base">
                  {post.content}
                </p>
              </div>

              {/* Media Carousel */}
              {mediaItems.length > 0 && currentMedia && (
                <div className="relative mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
                  {/* Media */}
                  <div className="flex min-h-[260px] max-h-[600px] items-center justify-center bg-primary/[0.03]">
                    {currentMedia.type === "image" ? (
                      <button
                        type="button"
                        onClick={openMediaViewer}
                        aria-label={`Open image ${activeMediaIndex + 1} in full screen`}
                        className="flex w-full cursor-zoom-in items-center justify-center"
                      >
                        <img
                          src={currentMedia.url}
                          alt={`Post attachment ${activeMediaIndex + 1}`}
                          className="max-h-[600px] w-full object-contain"
                        />
                      </button>
                    ) : (
                      <div className="relative w-full">
                        <video
                          src={currentMedia.url}
                          poster={currentMedia.thumbnailUrl}
                          controls
                          preload="metadata"
                          playsInline
                          className="max-h-[600px] w-full bg-surface"
                        >
                          Your browser does not support video playback.
                        </video>

                        <button
                          type="button"
                          onClick={openMediaViewer}
                          aria-label="Open video in full screen viewer"
                          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70"
                        >
                          <Maximize2 size={19} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Media Counter */}
                  {mediaItems.length > 1 && (
                    <>
                      <div className="absolute left-3 top-3 rounded-full border border-border bg-surface/90 px-3 py-1.5 text-xs font-semibold text-text shadow-sm backdrop-blur-sm">
                        {activeMediaIndex + 1} / {mediaItems.length}
                      </div>

                      {/* Previous Button */}
                      <button
                        type="button"
                        onClick={goToPreviousMedia}
                        aria-label="Previous media"
                        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
                      >
                        <ChevronLeft size={23} />
                      </button>

                      {/* Next Button */}
                      <button
                        type="button"
                        onClick={goToNextMedia}
                        aria-label="Next media"
                        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
                      >
                        <ChevronRight size={23} />
                      </button>

                      {/* Carousel Indicators */}
                      <div className="flex items-center justify-center gap-2 border-t border-border bg-surface px-4 py-3">
                        {mediaItems.map((media, index) => (
                          <button
                            key={media.publicId || index}
                            type="button"
                            onClick={() => setActiveMediaIndex(index)}
                            aria-label={`Show media ${index + 1}`}
                            aria-current={activeMediaIndex === index}
                            className={`h-2 rounded-full transition-all duration-300 ${
                              activeMediaIndex === index
                                ? "w-6 bg-primary"
                                : "w-2 bg-muted/30 hover:bg-primary/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Link Preview */}
              {post.linkPreview?.url && (
                <a
                  href={post.linkPreview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 block overflow-hidden rounded-2xl border border-border transition hover:border-primary/40"
                >
                  {post.linkPreview.image && (
                    <img
                      src={post.linkPreview.image}
                      alt=""
                      className="max-h-64 w-full object-cover"
                    />
                  )}

                  <div className="p-4">
                    {post.linkPreview.siteName && (
                      <p className="text-xs font-semibold text-primary">
                        {post.linkPreview.siteName}
                      </p>
                    )}

                    <h3 className="mt-1 font-bold text-text">
                      {post.linkPreview.title || post.linkPreview.url}
                    </h3>

                    {post.linkPreview.description && (
                      <p className="mt-2 text-sm text-muted">
                        {post.linkPreview.description}
                      </p>
                    )}
                  </div>
                </a>
              )}
            </div>

            {/* Engagement Bar */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                {/* Like Button */}
                <button
                  onClick={handleLike}
                  disabled={!user || isLiking}
                  aria-label={isLiked ? "Unlike post" : "Like post"}
                  aria-pressed={isLiked}
                  className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isLiked
                      ? "bg-red-500/10 text-red-500"
                      : "text-muted hover:bg-red-500/10 hover:text-red-500"
                  }`}
                >
                  <Heart
                    size={19}
                    fill={isLiked ? "currentColor" : "none"}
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

                  <span>{post.commentCount ?? comments.length}</span>
                </button>

                {/* Bookmark Button */}
                <button
                  onClick={toggleBookmark}
                  disabled={!user || isSaving}
                  aria-label={
                    isBookmarked ? "Remove bookmark" : "Bookmark post"
                  }
                  aria-pressed={isBookmarked}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isBookmarked
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  <Bookmark
                    size={19}
                    fill={isBookmarked ? "currentColor" : "none"}
                  />

                  <span>{isBookmarked ? "Saved" : "Save"}</span>
                </button>
              </div>

              {/* Share Button */}
              <button
                onClick={handleShare}
                className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-muted transition hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
              >
                {isCopied ? <Check size={17} /> : <Share2 size={17} />}

                <span>{isCopied ? "Copied!" : "Share"}</span>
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
            comments={comments}
            onAddComment={(content, parentComment) =>
              handleAddComment(post._id, content, parentComment)
            }
            onEditComment={(commentId, content) =>
              handleEditComment(commentId, content, post._id)
            }
            onDeleteComment={(commentId) =>
              handleDeleteComment(commentId, post._id)
            }
            onToggleCommentLike={(commentId, isLiked) =>
              handleToggleCommentLike(commentId, post._id, isLiked)
            }
          />
        </section>
      </main>
    </div>
  );
}

export default PostDetails;
