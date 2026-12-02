import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import {
  savePost,
  removeSavedPost,
} from "../../services/postService";
import { toast } from "sonner";

function usePostBookmark(
  postId: string,
  initialIsBookmarked: boolean = false,
  onBookmarkChange?: (isBookmarked: boolean) => void,
) {
  const { user } = useAuth();

  const [isBookmarked, setIsBookmarked] = useState(
    initialIsBookmarked,
  );

  const [isSaving, setIsSaving] = useState(false);

  // Sync bookmark state when post data changes
  useEffect(() => {
    setIsBookmarked(initialIsBookmarked);
  }, [postId, initialIsBookmarked]);

  const toggleBookmark = async () => {
    if (!user || isSaving) return;

    const previousState = isBookmarked;

    // Optimistic update
    setIsBookmarked(!previousState);
    setIsSaving(true);

    try {
      const response = previousState
        ? await removeSavedPost(postId)
        : await savePost(postId);

      setIsBookmarked(response.isBookmarked);

      // Notify the parent after successful backend update
      onBookmarkChange?.(response.isBookmarked);
    } catch (error) {
      setIsBookmarked(previousState);

      console.error("Unable to update bookmark:", error);

     toast.error(
  error instanceof Error
    ? error.message
    : "Unable to update bookmark. Please try again.",
);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isBookmarked,
    isSaving,
    toggleBookmark,
  };
}

export default usePostBookmark;