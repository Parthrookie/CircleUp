import { useEffect, useState } from "react";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";

import {
  getCommunityPosts,
  type CreatePostInput,
  type UpdatePostInput,
} from "../../services/postService";



import { getPostComments } from "../../services/commentService";

import {
  addActivity,
  removePostActivities,
} from "../../utils/activity";
import { usePostActions } from "../Post/usePostActions";

export function useCommunityPosts(
  communityId: string | undefined,
  canViewDiscussions: boolean,
  communityName: string | undefined,
) {
  const [communityPosts, setCommunityPosts] = useState<ApiPost[]>([]);

  const [communityComments, setCommunityComments] = useState<
    Record<string, ApiComment[]>
  >({});

  const [isLoadingPosts, setIsLoadingPosts] = useState(false);

  const [postActionError, setPostActionError] = useState("");

const {
  handleCreatePost: createPostAction,
  handleUpdatePost: updatePostAction,
  handleDeletePost: deletePostAction,
} = usePostActions();

  // --------------------------------------------------
  // Fetch Community Posts and Comments
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadPosts = async () => {
      if (!communityId || !canViewDiscussions) {
        setCommunityPosts([]);
        setCommunityComments({});
        setIsLoadingPosts(false);
        setPostActionError("");
        return;
      }

      setIsLoadingPosts(true);
      setPostActionError("");

      try {
        const response = await getCommunityPosts(communityId);

        if (!isMounted) return;

        const fetchedPosts = response.posts ?? [];

        setCommunityPosts(fetchedPosts);

        const commentResults = await Promise.all(
          fetchedPosts.map(async (post) => {
            try {
              const commentResponse = await getPostComments(post._id);

              return {
                postId: post._id,
                comments: commentResponse.comments ?? [],
              };
            } catch (error) {
              console.error(
                `Unable to load comments for post ${post._id}:`,
                error,
              );

              return {
                postId: post._id,
                comments: [],
              };
            }
          }),
        );

        if (!isMounted) return;

        const commentsMap: Record<string, ApiComment[]> = {};

        commentResults.forEach((result) => {
          commentsMap[result.postId] = result.comments;
        });

        setCommunityComments(commentsMap);
      } catch (error) {
        if (isMounted) {
          setCommunityPosts([]);
          setCommunityComments({});

          setPostActionError(
            error instanceof Error
              ? error.message
              : "Unable to load community discussions.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingPosts(false);
        }
      }
    };

    loadPosts();

    return () => {
      isMounted = false;
    };
  }, [communityId, canViewDiscussions]);

  // --------------------------------------------------
  // Create Post
  // --------------------------------------------------

  const handleCreatePost = async (newPost: CreatePostInput) => {
    if (!communityId || !communityName) return;

    try {
      const createdPost = await createPostAction({
        ...newPost,
        communityId,
      });

      setCommunityPosts((previous) => [createdPost, ...previous]);

      setCommunityComments((previous) => ({
        ...previous,
        [createdPost._id]: [],
      }));

      addActivity({
        type: "post",
        postId: createdPost._id,
        postTitle: createdPost.title,
        communityId,
        communityName,
      });
    } catch (error) {
      setPostActionError(
        error instanceof Error ? error.message : "Unable to create post.",
      );

      throw error;
    }
  };

  // --------------------------------------------------
  // Update Post
  // --------------------------------------------------

  const handleUpdatePost = async (
    postId: string,
    fields: UpdatePostInput,
  ) => {
    try {
      const updatedPost = await updatePostAction(postId, {
        title: fields.title,
        content: fields.content,
        tag: fields.tag,
        media: fields.media,
        hashtags: fields.hashtags,
        mentions: fields.mentions,
        isSpoiler: fields.isSpoiler,
        spoilerLabel: fields.spoilerLabel,
        linkPreview: fields.linkPreview,
      });

      setCommunityPosts((previous) =>
        previous.map((post) =>
          post._id === updatedPost._id ? updatedPost : post,
        ),
      );
    } catch (error) {
      setPostActionError(
        error instanceof Error ? error.message : "Unable to update post.",
      );

      throw error;
    }
  };

  // --------------------------------------------------
// Delete Post
// --------------------------------------------------

const handleDeletePost = async (postId: string) => {
  if (!communityId) return;

  try {
    await deletePostAction(postId);

    setCommunityPosts((previousPosts) =>
      previousPosts.filter((post) => post._id !== postId),
    );

    setCommunityComments((previousComments) => {
      const updatedComments = { ...previousComments };
      delete updatedComments[postId];
      return updatedComments;
    });

    localStorage.removeItem(`circleUpLiked-${postId}`);

    removePostActivities(postId, communityId);
  } catch (error) {
    setPostActionError(
      error instanceof Error ? error.message : "Unable to delete post.",
    );

    throw error;
  }
};

  return {
    communityPosts,
    setCommunityPosts,
    communityComments,
    setCommunityComments,
    isLoadingPosts,
    postActionError,
    setPostActionError,
    handleCreatePost,
    handleUpdatePost,
    handleDeletePost,
  };
}