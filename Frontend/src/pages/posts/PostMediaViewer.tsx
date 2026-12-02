import { useCallback, useEffect, useState, useRef } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  Image as ImageIcon,
  LoaderCircle,
} from "lucide-react";

import MediaViewerCanvas from "../../components/post media viewer/MediaViewerCanvas";
import MediaViewerPostInfo from "../../components/post media viewer/MediaViewerPostInfo";
import MediaViewerComments from "../../components/post media viewer/MediaViewerComments";

import { getPostById, likePost, unlikePost } from "../../services/postService";

import { usePostComments } from "../../hooks/Comment/usePostComments";

import { getPostComments } from "../../services/commentService";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";

import { useAuth } from "../../context/AuthContext";

import usePostBookmark from "../../hooks/Post/usePostBookmark";

import { addActivity, removeLikeActivity } from "../../utils/activity";

import { toast } from "sonner";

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

  const {
    isBookmarked,
    isSaving,
    toggleBookmark,
  } = usePostBookmark(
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

  // Comment operations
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

  // Close viewer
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

      toast.error(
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
    toast.error("Unable to copy the link. Please copy it manually.");
    }
  };

  // Scroll to discussion
  const handleCommentClick = () => {
    commentsContainerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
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
        <div className="relative flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
          {/* Main Media Area */}
          <MediaViewerCanvas
            currentMedia={currentMedia}
            currentIndex={currentIndex}
            mediaCount={media.length}
            postTitle={post.title}
            isFirst={isFirst}
            isLast={isLast}
            isZoomed={isZoomed}
            onClose={handleClose}
            onPrevious={() => goToMedia(currentIndex - 1)}
            onNext={() => goToMedia(currentIndex + 1)}
            onToggleZoom={() => setIsZoomed((previous) => !previous)}
          />

          {/* Right Sidebar */}
          <aside className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain lg:w-[420px] lg:flex-none xl:w-[450px]">
            <MediaViewerPostInfo
              post={post}
              currentIndex={currentIndex}
              isLiked={isLiked}
              isLiking={isLiking}
              isBookmarked={isBookmarked}
              isSaving={isSaving}
              isCopied={isCopied}
              likeCount={likeCount}
              commentCount={commentCount}
              isAuthenticated={Boolean(user)}
              onLike={handleLike}
              onCommentClick={handleCommentClick}
              onBookmark={toggleBookmark}
              onShare={handleShare}
              onMediaSelect={goToMedia}
            />

            <MediaViewerComments
              comments={comments}
              commentCount={commentCount}
              isLoading={isCommentsLoading}
              sectionRef={commentsContainerRef}
             onAddComment={(content, parentComment) =>
  handleAddComment(post._id, content, parentComment ?? undefined)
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
          </aside>
        </div>
      </main>
    </div>
  );
}

export default PostMediaViewer;