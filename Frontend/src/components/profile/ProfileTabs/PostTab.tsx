import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import { MessageSquare, Plus, RefreshCw, Trash2, X } from "lucide-react";

import type { ApiPost } from "../../../types/post";
import type { ApiComment } from "../../../types/comment";

import {
  getUserPosts as fetchUserPosts,
  deletePost,
} from "../../../services/postService";

import { getPostComments } from "../../../services/commentService";

import { usePostComments } from "../../../hooks/Comment/usePostComments";

import PostCard from "../../ui/PostCard";

// Individual post with its own comment state
function UserPostCard({
  post,
  onDelete,
}: {
  post: ApiPost;
  onDelete: (postId: string) => void;
}) {
  const [postData, setPostData] = useState(post);
  const [comments, setComments] = useState<ApiComment[]>([]);


  // Sync post data when updated
  useEffect(() => {
    setPostData(post);
  }, [post]);

  // Load comments for this post
  useEffect(() => {
    let isMounted = true;

    const loadComments = async () => {
      try {
        const response = await getPostComments(post._id);

        if (isMounted) {
          setComments(response.comments);
        }
      } catch (error) {
        console.error(`Unable to load comments for post ${post._id}:`, error);
      }
    };

    loadComments();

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
    getPost: (postId) =>
      postData._id === postId ? postData : undefined,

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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PostCard
        post={postData}
        comments={comments}
        onDelete={onDelete}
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
      />
    </motion.div>
  );
}

interface PostTabProps {
  onTotalChange: (total: number) => void;
}

function PostTab({ onTotalChange }: PostTabProps) {
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
const [pendingDeletePostId, setPendingDeletePostId] = useState<string | null>(null);

  // Load profile posts
  const loadPosts = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetchUserPosts(1, 50);

      setPosts(response.posts);
      setTotal(response.total);
      onTotalChange(response.total);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load your posts.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetchUserPosts(1, 50);

        if (!isMounted) return;

        setPosts(response.posts);
        setTotal(response.total);
        onTotalChange(response.total);
      } catch (error) {
        if (!isMounted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load your posts.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [onTotalChange]);

  // Delete profile post
  const handleDeletePost = async (postId: string) => {
  setPendingDeletePostId(postId);
  setShowDeleteModal(true);
};

const confirmDeletePost = async () => {
  if (!pendingDeletePostId) return;

  const postId = pendingDeletePostId;

  try {
    setDeletingPostId(postId);
    setDeleteError("");
    setShowDeleteModal(false);

    await deletePost(postId);

    setPosts((previous) =>
      previous.filter((post) => post._id !== postId),
    );

    setTotal((previous) => {
      const updatedTotal = Math.max(0, previous - 1);
      onTotalChange(updatedTotal);
      return updatedTotal;
    });
  } catch (error) {
    console.error("Unable to delete post:", error);

    setDeleteError(
      error instanceof Error
        ? error.message
        : "Unable to delete this post. Please try again.",
    );
  } finally {
    setDeletingPostId(null);
    setPendingDeletePostId(null);
  }
};

const closeDeleteModal = () => {
  setShowDeleteModal(false);
  setPendingDeletePostId(null);
};

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-text">Your Posts</h2>

          <p className="mt-1 text-sm text-muted">
            Thoughts and ideas you've shared.
          </p>
        </div>

        <span className="shrink-0 rounded-xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 px-4 py-2 text-sm font-bold text-primary">
          {total} Posts
        </span>
      </div>

      {/* Delete Error */}
      {deleteError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-500">
          {deleteError}
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

          <p className="mt-4 text-sm font-medium text-muted">
            Loading your posts...
          </p>
        </div>
      ) : error ? (
        /* Error */
        <div className="rounded-2xl border border-red-500/20 bg-surface px-6 py-12 text-center">
          <p className="text-sm font-semibold text-red-500">{error}</p>

          <button
            type="button"
            onClick={loadPosts}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : posts.length > 0 ? (
        <div className="space-y-5">
          {posts.map((post) => (
            <div
              key={post._id}
              className={
                deletingPostId === post._id
                  ? "pointer-events-none opacity-50"
                  : ""
              }
            >
              <UserPostCard
                post={post}
                onDelete={handleDeletePost}
              />
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
            <MessageSquare size={28} />
          </div>

          <h3 className="text-xl font-bold text-text">No posts yet</h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            You haven't shared anything yet. Start a discussion and share your
            ideas with your communities.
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
{/* Delete Confirmation Modal */}
<AnimatePresence>
  {showDeleteModal && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={closeDeleteModal}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <Trash2 size={26} />
          </div>

          <button
            type="button"
           onClick={closeDeleteModal}
            className="rounded-xl p-2 text-muted transition hover:bg-app-bg hover:text-text"
          >
            <X size={20} />
          </button>
        </div>

        <h3 className="text-xl font-bold text-text">
          Delete this post?
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted">
          Are you sure you want to delete this post? This action cannot be
          undone.
        </p>

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={closeDeleteModal}
            className="flex-1 rounded-xl border border-border bg-app-bg px-4 py-3 text-sm font-semibold text-text transition hover:bg-border"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={confirmDeletePost}
            disabled={deletingPostId !== null}
            className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
          >
            Delete Post
          </button>
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
      
    </div>
  );
}

export default PostTab;