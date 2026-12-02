import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle } from "lucide-react";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";

import { useAuth } from "../../context/AuthContext";

import {
  getPostById,
  likePost,
  unlikePost,
} from "../../services/postService";

import { getPostComments } from "../../services/commentService";

import { usePostComments } from "../../hooks/Comment/usePostComments";

import { addActivity, removeLikeActivity } from "../../utils/activity";

import usePostBookmark from "../../hooks/Post/usePostBookmark";

import PostAuthorHeader from "../../components/post details/PostAuthorHeader";
import PostContent from "../../components/post details/PostContent";
import PostMediaCarousel from "../../components/post details/PostMediaCarousel";
import PostLinkPreview from "../../components/post details/PostLinkPreview";
import PostEngagementBar from "../../components/post details/PostEngagementBar";
import PostDetailsComments from "../../components/post details/PostDetailsComments";

import { toast } from "sonner";

function PostDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [post, setPost] = useState<ApiPost | null>(null);
  const [comments, setComments] = useState<ApiComment[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isLiking, setIsLiking] = useState(false);

  const commentsRef = useRef<HTMLElement>(null);

  const { isBookmarked, isSaving, toggleBookmark } = usePostBookmark(
    post?._id ?? "",
    post?.isBookmarked ?? false,
  );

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

      // Synchronize like state with backend response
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

     toast.error(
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
            <PostAuthorHeader
              author={post.author}
              createdAt={post.createdAt}
            />

            {/* Post Content */}
            <div className="mt-7 border-t border-border pt-6">
              <PostContent
                title={post.title}
                content={post.content}
                tag={post.tag}
              />

              {/* Media Carousel */}
              {post.media && post.media.length > 0 && (
                <PostMediaCarousel
                  postId={post._id}
                  media={post.media}
                />
              )}

              {/* Link Preview */}
              <PostLinkPreview linkPreview={post.linkPreview} />
            </div>

            {/* Engagement Bar */}
            <PostEngagementBar
              isLiked={isLiked}
              likeCount={likeCount}
              commentCount={post.commentCount ?? comments.length}
              isBookmarked={isBookmarked}
              isLiking={isLiking}
              isSaving={isSaving}
              isAuthenticated={Boolean(user)}
              onLike={handleLike}
              onComment={handleCommentClick}
              onBookmark={toggleBookmark}
            />
          </div>
        </article>

        {/* Comments Section */}
        <PostDetailsComments
          comments={comments}
          sectionRef={commentsRef}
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
      </main>
    </div>
  );
}

export default PostDetails;