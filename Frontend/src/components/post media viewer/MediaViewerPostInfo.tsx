import {
  Clock3,
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Check,
} from "lucide-react";

import type { ApiPost } from "../../types/post";

interface MediaViewerPostInfoProps {
  post: ApiPost;
  currentIndex: number;
  isLiked: boolean;
  isLiking: boolean;
  isBookmarked: boolean;
  isSaving: boolean;
  isCopied: boolean;
  likeCount: number;
  commentCount: number;
  isAuthenticated: boolean;
  onLike: () => void;
  onCommentClick: () => void;
  onBookmark: () => void;
  onShare: () => void;
  onMediaSelect: (index: number) => void;
}

function MediaViewerPostInfo({
  post,
  currentIndex,
  isLiked,
  isLiking,
  isBookmarked,
  isSaving,
  isCopied,
  likeCount,
  commentCount,
  isAuthenticated,
  onLike,
  onCommentClick,
  onBookmark,
  onShare,
  onMediaSelect,
}: MediaViewerPostInfoProps) {
  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const media = post.media ?? [];

  return (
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
          onClick={onLike}
          disabled={!isAuthenticated || isLiking}
          aria-label={isLiked ? "Unlike post" : "Like post"}
          aria-pressed={isLiked}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
            isLiked
              ? "bg-red-500/10 text-red-500"
              : "text-muted hover:bg-red-500/10 hover:text-red-500"
          }`}
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
          {likeCount} Likes
        </button>

        {/* Comments */}
        <button
          onClick={onCommentClick}
          aria-label="Scroll to comments"
          className="flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold text-muted transition hover:bg-primary/10 hover:text-primary"
        >
          <MessageCircle size={18} />
          {commentCount} Comments
        </button>

        {/* Bookmark */}
        <button
          onClick={onBookmark}
          disabled={!isAuthenticated || isSaving}
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark post"}
          aria-pressed={isBookmarked}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
            isBookmarked
              ? "bg-primary/10 text-primary"
              : "text-muted hover:bg-primary/10 hover:text-primary"
          }`}
        >
          <Bookmark
            size={18}
            fill={isBookmarked ? "currentColor" : "none"}
          />
          {isBookmarked ? "Saved" : "Save"}
        </button>
      </div>

      {/* Share */}
      <button
        onClick={onShare}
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
              onClick={() => onMediaSelect(itemIndex)}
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
  );
}

export default MediaViewerPostInfo;