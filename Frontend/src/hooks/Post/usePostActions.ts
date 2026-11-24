import {
  createPost,
  updatePost,
  deletePost,
} from "../../services/postService";

import type {
  CreatePostInput,
  UpdatePostInput,
} from "../../services/postService";

export function usePostActions() {
  const handleCreatePost = async (input: CreatePostInput) => {
    const response = await createPost(input);
    return response.post;
  };

  const handleUpdatePost = async (
    postId: string,
    input: UpdatePostInput,
  ) => {
    const response = await updatePost(postId, input);
    return response.post;
  };

  const handleDeletePost = async (postId: string) => {
    await deletePost(postId);
  };

  return {
    handleCreatePost,
    handleUpdatePost,
    handleDeletePost,
  };
}