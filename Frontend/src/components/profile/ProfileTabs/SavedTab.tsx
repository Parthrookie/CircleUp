import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import { Bookmark, Plus, RefreshCw } from "lucide-react";

import type { ApiPost } from "../../../types/post";
import type { ApiComment } from "../../../types/comment";

import { getSavedPosts } from "../../../services/postService";
import { getPostComments } from "../../../services/commentService";

import { usePostComments } from "../../../hooks/Comment/usePostComments";

import PostCard from "../../ui/PostCard";

// Individual saved post with its own comment state
function SavedPostCard({
  post,
  onRemove,
}: {
  post: ApiPost;
  onRemove: (postId: string) => void;
}) {
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [postData, setPostData] = useState(post);

  // Sync post data if parent updates it
  useEffect(() => {
    setPostData(post);
  }, [post]);

  // Load comments for this post
  useEffect(() => {
    let isMounted = true;

    const fetchComments = async () => {
      try {
        const response = await getPostComments(post._id);

        if (isMounted) {
          setComments(response.comments);
        }
      } catch (error) {
        console.error(`Unable to load comments for post ${post._id}:`, error);
      }
    };

    fetchComments();

    return () => {
      isMounted = false;
    };
  }, [post._id]);

  // Comment handlers
  const {
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    handleToggleCommentLike,
  } = usePostComments({
    getPost: (postId) => (postData._id === postId ? postData : undefined),

    updateComments: (_postId, updater) => {
      setComments((previous) => updater(previous));
    },

    updateCommentCount: (_postId, difference) => {
      setPostData((previous) => ({
        ...previous,
        commentCount: Math.max(
          0,
          (previous.commentCount ?? comments.length) + difference,
        ),
      }));
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PostCard
        post={{
          ...postData,
          isBookmarked: true,
        }}
        comments={comments}
        onAddComment={(postId, content, parentComment) =>
          handleAddComment(postId, content, parentComment)
        }
        onEditComment={(commentId, content) =>
          handleEditComment(commentId, content, postData._id)
        }
        onDeleteComment={(commentId) =>
          handleDeleteComment(commentId, postData._id)
        }
        onToggleCommentLike={(commentId, isLiked) =>
          handleToggleCommentLike(commentId, postData._id, isLiked)
        }
        onBookmarkChange={(isBookmarked) => {
          if (!isBookmarked) {
            onRemove(postData._id);
          }
        }}
      />
    </motion.div>
  );
}

function SavedTab() {
  const [savedPosts, setSavedPosts] = useState<ApiPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSavedPosts = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getSavedPosts(1, 50);

      setSavedPosts(response.posts);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to load saved posts.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const handleRemovePost = (postId: string) => {
    setSavedPosts((previous) => previous.filter((post) => post._id !== postId));
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-16">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

        <p className="mt-4 text-sm font-medium text-muted">
          Loading saved posts...
        </p>
      </div>
    );
  }

  // Error state
  if (error && savedPosts.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-surface px-6 py-14 text-center">
        <p className="text-sm font-medium text-red-500">{error}</p>

        <button
          type="button"
          onClick={fetchSavedPosts}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-text">Saved Posts</h2>

          <p className="mt-1 text-sm text-muted">
            Posts you've bookmarked for later.
          </p>
        </div>

        <span className="shrink-0 rounded-xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 px-4 py-2 text-sm font-bold text-primary">
          {savedPosts.length} Saved
        </span>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Saved Posts */}
      {savedPosts.length > 0 ? (
        <div className="space-y-5">
          {savedPosts.map((post) => (
            <SavedPostCard
              key={post._id}
              post={post}
              onRemove={handleRemovePost}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
            <Bookmark size={28} />
          </div>

          <h3 className="text-xl font-bold text-text">No saved posts</h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            Nothing saved yet. Bookmark posts you want to revisit.
          </p>

          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <Plus size={17} />
            Explore Communities
          </Link>
        </div>
      )}
    </div>
  );
}

export default SavedTab;