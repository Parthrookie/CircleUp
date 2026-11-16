import { useAuth } from "../../context/AuthContext";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";

import {
  createComment,
  updateComment,
  deleteComment,
  getPostComments,
  likeComment,
  unlikeComment,
} from "../../services/commentService";

import {
  addActivity,
} from "../../utils/activity";

interface UsePostCommentsOptions {
  getPost: (postId: string) => ApiPost | undefined;

  updateComments: (
    postId: string,
    updater: (previous: ApiComment[]) => ApiComment[],
  ) => void;

  updateCommentCount: (
    postId: string,
    difference: number,
  ) => void;
}

export function usePostComments({
  getPost,
  updateComments,
  updateCommentCount,
}: UsePostCommentsOptions) {
  const { user } = useAuth();

  // Add a comment or reply
  const handleAddComment = async (
    postId: string,
    content: string,
    parentComment?: string,
  ) => {
    const post = getPost(postId);
    if (!post) return;

    try {
      const response = await createComment(postId, {
        content,
        ...(parentComment ? { parentComment } : {}),
      });

      updateComments(postId, (previous) => [
        ...previous,
        response.comment,
      ]);

      updateCommentCount(postId, 1);

      if (!parentComment) {
        addActivity({
          type: "comment",
          postId: post._id,
          postTitle: post.title,
          communityId: post.community._id,
          communityName: post.community.name,
        });
      }
    } catch (error) {
      console.error("Unable to add comment:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to add comment. Please try again.",
      );
    }
  };

  // Edit a comment
  const handleEditComment = async (
    commentId: string,
    content: string,
    postId: string,
  ) => {
    try {
      const response = await updateComment(commentId, { content });

      updateComments(postId, (previous) =>
        previous.map((comment) =>
          comment._id === commentId
            ? response.comment
            : comment,
        ),
      );
    } catch (error) {
      console.error("Unable to edit comment:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to edit comment.",
      );
    }
  };

  // Delete a comment and its replies
  const handleDeleteComment = async (
    commentId: string,
    postId: string,
  ) => {
    try {
      const response = await deleteComment(commentId);

      const commentsResponse = await getPostComments(postId);

      updateComments(postId, () => commentsResponse.comments);

      updateCommentCount(
        postId,
        -(response.deletedCount ?? 1),
      );
    } catch (error) {
      console.error("Unable to delete comment:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to delete comment.",
      );
    }
  };

  // Like or unlike a comment
  const handleToggleCommentLike = async (
    commentId: string,
    postId: string,
    isLiked: boolean,
  ) => {
    if (!user) return;

    try {
      const response = isLiked
        ? await unlikeComment(commentId)
        : await likeComment(commentId);

      updateComments(postId, (previous) =>
        previous.map((comment) => {
          if (comment._id !== commentId) return comment;

          const currentLikes = Array.isArray(comment.likes)
            ? comment.likes
            : [];

          const updatedLikes = response.isLiked
            ? currentLikes.some(
                (like) => String(like) === String(user.id),
              )
              ? currentLikes
              : [...currentLikes, user.id]
            : currentLikes.filter(
                (like) => String(like) !== String(user.id),
              );

          return {
            ...comment,
            likes: updatedLikes,
          };
        }),
      );
    } catch (error) {
      console.error("Unable to update comment like:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to update comment like.",
      );
    }
  };

  return {
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    handleToggleCommentLike,
  };
}