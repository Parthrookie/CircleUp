import { useCallback, useEffect, useState, useRef } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
  Image as ImageIcon,
  LoaderCircle,
  Heart,
  Bookmark,
  MessageCircle,
  Share2,
  Check,
  Clock3,
} from "lucide-react";


import CommentSection from "../../components/ui/CommentSection";

import { getPostById, likePost, unlikePost } from "../../services/postService";

import { usePostComments } from "../../hooks/Comment/usePostComments";

import { getPostComments } from "../../services/commentService";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";

import { useAuth } from "../../context/AuthContext";

import usePostBookmark from "../../hooks/Post/usePostBookmark";

import { addActivity, removeLikeActivity } from "../../utils/activity";

function PostMediaViewer() {
  const { id, index } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState<ApiPost | null>(null);
  const [comments, setComments] = useState<ApiComment[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [error, setError] = useState("");

  const [isZoomed, setIsZoomed] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const { isBookmarked, isSaving, toggleBookmark } = usePostBookmark(
    post?._id ?? "",
    post?.isBookmarked ?? false,
  );
  const [isCopied, setIsCopied] = useState(false);

  const shareTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commentsContainerRef = useRef<HTMLElement | null>(null);

  const currentIndex = Number(index);
  const media = post?.media ?? [];
  const currentMedia = media[currentIndex];

  const likes = Array.isArray(post?.likes) ? post.likes : [];

  const isLiked = Boolean(
    user && likes.some((like) => String(like) === String(user.id)),
  );

  const likeCount = likes.length;
  const commentCount = post?.commentCount ?? comments.length;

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

  // Fetch post and comments
  useEffect(() => {
    let isMounted = true;

    const loadPost = async () => {
      if (!id) {
        setError("Invalid post.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const response = await getPostById(id);

        if (!isMounted) return;

        setPost(response.post);

        setIsCommentsLoading(true);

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
        } finally {
          if (isMounted) {
            setIsCommentsLoading(false);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Unable to load media.",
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

  // Validate media index
  useEffect(() => {
    if (!post || !id) return;

    if (
      !Number.isInteger(currentIndex) ||
      currentIndex < 0 ||
      currentIndex >= media.length
    ) {
      navigate(`/post/${id}/media/0`, {
        replace: true,
      });
    }
  }, [post, id, currentIndex, media.length, navigate]);

  // Navigate between media items
  const goToMedia = useCallback(
    (newIndex: number) => {
      if (newIndex < 0 || newIndex >= media.length || !id) {
        return;
      }

      setIsZoomed(false);

      navigate(`/post/${id}/media/${newIndex}`, {
        replace: true,
      });
    },
    [id, media.length, navigate],
  );

  const handleClose = useCallback(() => {
    if (id) {
      navigate(`/post/${id}`);
    } else {
      navigate("/");
    }
  }, [id, navigate]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "VIDEO" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "Escape") {
        handleClose();
      }

      if (event.key === "ArrowLeft") {
        goToMedia(currentIndex - 1);
      }

      if (event.key === "ArrowRight") {
        goToMedia(currentIndex + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentIndex, goToMedia, handleClose]);

  // Reset zoom when media changes
  useEffect(() => {
    setIsZoomed(false);
  }, [currentIndex]);

  // Clean up share feedback timer
  useEffect(() => {
    return () => {
      if (shareTimeoutRef.current) {
        clearTimeout(shareTimeoutRef.current);
      }
    };
  }, []);

  // Toggle like
  const handleLike = async () => {
    if (!post || !user || isLiking) return;

    setIsLiking(true);

    const previousLikes = Array.isArray(post.likes) ? [...post.likes] : [];

    const previouslyLiked = previousLikes.some(
      (like) => String(like) === String(user.id),
    );

    setPost((current) => {
      if (!current) return current;

      const currentLikes = Array.isArray(current.likes) ? current.likes : [];

      return {
        ...current,
        likes: previouslyLiked
          ? currentLikes.filter((like) => String(like) !== String(user.id))
          : [...currentLikes, user.id],
      };
    });

    try {
      const response = previouslyLiked
        ? await unlikePost(post._id)
        : await likePost(post._id);

      setPost((current) => {
        if (!current) return current;

        const currentLikes = Array.isArray(current.likes) ? current.likes : [];

        const updatedLikes = response.isLiked
          ? currentLikes.some((like) => String(like) === String(user.id))
            ? currentLikes
            : [...currentLikes, user.id]
          : currentLikes.filter((like) => String(like) !== String(user.id));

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
      setPost((current) =>
        current ? { ...current, likes: previousLikes } : current,
      );

      console.error("Unable to update like:", likeError);

      alert(
        likeError instanceof Error
          ? likeError.message
          : "Unable to update like. Please try again.",
      );
    } finally {
      setIsLiking(false);
    }
  };

  // Share post
  const handleShare = async () => {
    if (!post) return;

    try {
      const postUrl = `${window.location.origin}/post/${post._id}`;

      await navigator.clipboard.writeText(postUrl);

      setIsCopied(true);

      if (shareTimeoutRef.current) {
        clearTimeout(shareTimeoutRef.current);
      }

      shareTimeoutRef.current = setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch {
      alert("Unable to copy the link. Please copy it manually.");
    }
  };

  // Scroll to discussion
  const handleCommentClick = () => {
    commentsContainerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Format post date
  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-screen flex-col overflow-hidden bg-app-bg text-text">
        

        <div className="flex min-h-0 flex-1 items-center justify-center">
          <LoaderCircle size={36} className="animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // Error state
  if (error || !post || !currentMedia) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
        

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <ImageIcon size={48} className="mb-4 text-muted/40" />

          <h1 className="text-xl font-bold">Unable to display media</h1>

          <p className="mt-2 max-w-md text-sm text-muted">
            {error || "This media may no longer be available."}
          </p>

          <button
            onClick={handleClose}
            className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Return to Post
          </button>
        </div>
      </div>
    );
  }

  const isFirst = currentIndex === 0;
  const isLast = currentIndex === media.length - 1;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-app-bg text-text">
      

      <main className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col overflow-hidden px-3 py-3 sm:px-5 lg:px-6">
        {/* Viewer Content */}
        <div className="relative flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
          {/* Main Media Area */}
          <section className="relative flex min-h-[240px] h-[42vh] shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-border bg-surface shadow-sm lg:h-auto lg:min-h-0 lg:flex-1">
            {/* Close Viewer */}
            <button
              onClick={handleClose}
              aria-label="Close media viewer"
              className="absolute left-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
            >
              <X size={22} />
            </button>

            {/* Previous Media */}
            {!isFirst && (
              <button
                onClick={() => goToMedia(currentIndex - 1)}
                aria-label="Previous media"
                className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white sm:left-5 sm:h-12 sm:w-12"
              >
                <ChevronLeft size={27} />
              </button>
            )}

            {/* Current Media */}
            <div className="flex h-full min-h-0 w-full items-center justify-center overflow-auto p-3 sm:p-5">
              {currentMedia.type === "image" ? (
                <img
                  key={currentMedia.publicId || currentMedia.url}
                  src={currentMedia.url}
                  alt={`Image ${currentIndex + 1} from ${post.title}`}
                  onClick={() => setIsZoomed((previous) => !previous)}
                  className={`h-full w-full select-none object-contain transition-transform duration-300 ${
                    isZoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in"
                  }`}
                  draggable={false}
                />
              ) : (
                <video
                  key={currentMedia.publicId || currentMedia.url}
                  src={currentMedia.url}
                  poster={currentMedia.thumbnailUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="h-auto w-auto max-h-full max-w-full object-contain"
                >
                  Your browser does not support video playback.
                </video>
              )}
            </div>

            {/* Next Media */}
            {!isLast && (
              <button
                onClick={() => goToMedia(currentIndex + 1)}
                aria-label="Next media"
                className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white sm:right-5 sm:h-12 sm:w-12"
              >
                <ChevronRight size={27} />
              </button>
            )}

            {/* Zoom Button */}
            {currentMedia.type === "image" && (
              <button
                onClick={() => setIsZoomed((previous) => !previous)}
                aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                className="absolute bottom-4 right-4 z-20 rounded-xl border border-border bg-surface/90 p-3 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
              >
                {isZoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
              </button>
            )}

            {/* Media Counter - Bottom Center */}
            {media.length > 1 && (
              <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-border bg-surface/90 px-4 py-2 text-xs font-semibold text-text shadow-md backdrop-blur-sm">
                {currentIndex + 1} / {media.length}
              </div>
            )}
          </section>

          {/* Right Sidebar */}
          <aside className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain lg:w-[420px] lg:flex-none xl:w-[450px]">
            {/* Post Information and Actions Card */}
            <section className="shrink-0 rounded-3xl border border-border bg-surface p-5 shadow-sm">
              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 text-sm font-bold text-primary">
                  {post.author.avatar ? (
                    <img
                      src={post.author.avatar}
                      alt={post.author.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    post.author.name
                      ?.split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "U"
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-text">
                    {post.author.name}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                    <Clock3 size={12} />
                    {formatDate(post.createdAt)}
                  </p>
                </div>
              </div>

              {/* Post Content */}
              <div className="mt-5 border-t border-border pt-5">
                {post.tag && (
                  <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {post.tag}
                  </span>
                )}

                <h2 className="mt-3 text-lg font-bold leading-snug text-text">
                  {post.title}
                </h2>

                {post.content && (
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-text/75">
                    {post.content}
                  </p>
                )}
              </div>

              {/* Engagement Actions */}
              <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-primary/[0.04] p-2">
                {/* Like */}
                <button
                  onClick={handleLike}
                  disabled={!user || isLiking}
                  aria-label={isLiked ? "Unlike post" : "Like post"}
                  aria-pressed={isLiked}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isLiked
                      ? "bg-red-500/10 text-red-500"
                      : "text-muted hover:bg-red-500/10 hover:text-red-500"
                  }`}
                >
                  <Heart size={21} fill={isLiked ? "currentColor" : "none"} />
                  {likeCount} Likes
                </button>

                {/* Comments */}
                <button
                  onClick={handleCommentClick}
                  aria-label="Scroll to comments"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold text-muted transition hover:bg-primary/10 hover:text-primary"
                >
                  <MessageCircle size={21} />
                  {commentCount} Comments
                </button>

                {/* Bookmark */}
                <button
                  onClick={toggleBookmark}
                  disabled={!user || isSaving}
                  aria-label={
                    isBookmarked ? "Remove bookmark" : "Bookmark post"
                  }
                  aria-pressed={isBookmarked}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isBookmarked
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  <Bookmark
                    size={21}
                    fill={isBookmarked ? "currentColor" : "none"}
                  />
                  {isBookmarked ? "Saved" : "Save"}
                </button>
              </div>

              {/* Share */}
              <button
                onClick={handleShare}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted transition hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
              >
                {isCopied ? <Check size={18} /> : <Share2 size={18} />}

                {isCopied ? "Link Copied!" : "Share Post"}
              </button>

              {/* Media Indicators */}
              {media.length > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2 border-t border-border pt-4">
                  {media.map((item, itemIndex) => (
                    <button
                      key={`${item.publicId || item.url}-${itemIndex}`}
                      onClick={() => goToMedia(itemIndex)}
                      aria-label={`View media ${itemIndex + 1}`}
                      aria-current={
                        itemIndex === currentIndex ? "true" : undefined
                      }
                      className={`h-2 rounded-full transition-all duration-300 ${
                        itemIndex === currentIndex
                          ? "w-6 bg-primary"
                          : "w-2 bg-muted/30 hover:bg-primary/50"
                      }`}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Separate Discussion Card */}
            <section
              ref={commentsContainerRef}
              className="flex min-h-[300px] min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
            >
              {/* Discussion Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <MessageCircle size={20} className="text-primary" />

                  <h3 className="font-bold text-text">Discussion</h3>
                </div>

                <span className="text-xs font-medium text-muted">
                  {commentCount} comments
                </span>
              </div>

              {/* Scrollable Comments */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
                {isCommentsLoading ? (
                  <div className="flex justify-center py-8">
                    <LoaderCircle className="animate-spin text-primary" />
                  </div>
                ) : (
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
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default PostMediaViewer;
