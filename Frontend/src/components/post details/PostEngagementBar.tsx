import { useEffect, useRef, useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Check,
  Bookmark,
} from "lucide-react";

import { toast } from "sonner";

interface PostEngagementBarProps {
  isLiked: boolean;
  likeCount: number;
  commentCount: number;
  isBookmarked: boolean;
  isLiking: boolean;
  isSaving: boolean;
  isAuthenticated: boolean;
  onLike: () => void;
  onComment: () => void;
  onBookmark: () => void;
}

function PostEngagementBar({
  isLiked,
  likeCount,
  commentCount,
  isBookmarked,
  isLiking,
  isSaving,
  isAuthenticated,
  onLike,
  onComment,
  onBookmark,
}: PostEngagementBarProps) {
  const [isCopied, setIsCopied] = useState(false);

  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);

      setIsCopied(true);

      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }

      copyTimeoutRef.current = setTimeout(() => {
        setIsCopied(false);
        copyTimeoutRef.current = null;
      }, 2000);
    } catch {
      toast.error("Unable to copy the link. Please copy it manually.");
    }
  };

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
        {/* Like Button */}
        <button
          type="button"
          onClick={onLike}
          disabled={!isAuthenticated || isLiking}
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
          type="button"
          onClick={onComment}
          className="group flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition hover:bg-primary/10 hover:text-primary"
        >
          <MessageCircle
            size={19}
            className="transition group-hover:scale-110"
          />

          <span>{commentCount}</span>
        </button>

        {/* Bookmark Button */}
        <button
          type="button"
          onClick={onBookmark}
          disabled={!isAuthenticated || isSaving}
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark post"}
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
        type="button"
        onClick={handleShare}
        className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-muted transition hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
      >
        {isCopied ? <Check size={17} /> : <Share2 size={17} />}

        <span>{isCopied ? "Copied!" : "Share"}</span>
      </button>
    </div>
  );
}

export default PostEngagementBar;