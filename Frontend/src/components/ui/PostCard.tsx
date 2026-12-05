import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Trash2,
  Pencil,
  Bookmark,
  Eye,
  EyeOff,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Check,
  LoaderCircle,
} from "lucide-react";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";
import CommentSection from "./CommentSection";

import { useAuth } from "../../context/AuthContext";

import {
  likePost,
  unlikePost,
  voteOnPoll,
  removePollVote,
  getPostById,
} from "../../services/postService";

import { addActivity, removeLikeActivity } from "../../utils/activity";
import usePostBookmark from "../../hooks/Post/usePostBookmark";

import { toast } from "sonner";

interface PostCardProps {
  post: ApiPost;
  onDelete?: (postId: string) => void;
  onEdit?: (postId: string) => void;
  comments: ApiComment[];
  onBookmarkChange?: (isBookmarked: boolean) => void;

  onAddComment: (
    postId: string,
    content: string,
    parentComment?: string,
  ) => void;

  onEditComment: (commentId: string, content: string) => void;

  onDeleteComment: (commentId: string) => void;

  onToggleCommentLike: (commentId: string, isLiked: boolean) => void;
}

function PostCard({
  post,
  onDelete,
  onEdit,
  comments,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
  onBookmarkChange,
}: PostCardProps) {
  const { user } = useAuth();

  const postLikes = Array.isArray(post.likes) ? post.likes : [];

  const hasUserLiked = postLikes.some((like) => {
    const likeId =
      typeof like === "string"
        ? like
        : (like as unknown as { _id?: string })._id;

    return String(likeId) === String(user?.id);
  });

  const [isLiked, setIsLiked] = useState(hasUserLiked);
  const [likeCount, setLikeCount] = useState(postLikes.length);
  const [isLiking, setIsLiking] = useState(false);

  const { isBookmarked, isSaving, toggleBookmark } = usePostBookmark(
    post._id,
    post.isBookmarked,
    onBookmarkChange,
  );

  const [showComments, setShowComments] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showSpoiler, setShowSpoiler] = useState(false);

  const navigate = useNavigate();
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  // Poll state
  const [poll, setPoll] = useState(post.poll);
  const [selectedPollOptions, setSelectedPollOptions] = useState<string[]>([]);
  const [isVoting, setIsVoting] = useState(false);
  const [pollError, setPollError] = useState("");

  // Sync poll when post data changes
  useEffect(() => {
    setPoll(post.poll);
    setSelectedPollOptions(post.poll?.selectedOptionIds ?? []);
    setPollError("");
  }, [post.poll]);

  // Sync like state when post data changes
  useEffect(() => {
    const likes = Array.isArray(post.likes) ? post.likes : [];

    setIsLiked(
      likes.some((like) => {
        const likeId =
          typeof like === "string"
            ? like
            : (like as unknown as { _id?: string })._id;

        return String(likeId) === String(user?.id);
      }),
    );

    setLikeCount(likes.length);
  }, [post.likes, user?.id]);

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  // Like post
  const handleLike = async () => {
    if (!user || isLiking) return;

    setIsLiking(true);

    const previousLiked = isLiked;
    const previousCount = likeCount;

    setIsLiked(!previousLiked);
    setLikeCount(previousCount + (previousLiked ? -1 : 1));

    try {
      const response = previousLiked
        ? await unlikePost(post._id)
        : await likePost(post._id);

      setIsLiked(response.isLiked);
      setLikeCount(response.likeCount);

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
    } catch (error) {
      setIsLiked(previousLiked);
      setLikeCount(previousCount);

      console.error("Unable to update post like:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update like. Please try again.",
      );
    } finally {
      setIsLiking(false);
    }
  };

  // Share post
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/post/${post._id}`,
      );

      setIsCopied(true);

      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch {
      toast.error("Unable to copy the link. Please copy it manually.");
    }
  };

  // Select poll option
  const handlePollOptionSelect = (optionId: string) => {
    if (!poll || isVoting || !user) return;

    setPollError("");

    if (poll.allowMultipleVotes) {
      setSelectedPollOptions((previous) =>
        previous.includes(optionId)
          ? previous.filter((id) => id !== optionId)
          : [...previous, optionId],
      );
    } else {
      setSelectedPollOptions([optionId]);
    }
  };

  // Refresh poll from backend
  const refreshPoll = async () => {
    const response = await getPostById(post._id);
    setPoll(response.post.poll);
    setSelectedPollOptions(response.post.poll?.selectedOptionIds ?? []);
  };

  // Submit poll vote
  const handleVote = async () => {
    if (!poll || !user || isVoting) return;

    if (selectedPollOptions.length === 0) {
      setPollError("Please select at least one option.");
      return;
    }

    setIsVoting(true);
    setPollError("");

    try {
      await voteOnPoll(post._id, selectedPollOptions);

      await refreshPoll();
    } catch (error) {
      console.error("Unable to submit poll vote:", error);

      setPollError(
        error instanceof Error
          ? error.message
          : "Unable to submit your vote. Please try again.",
      );
    } finally {
      setIsVoting(false);
    }
  };

  // Remove poll vote
  const handleRemoveVote = async () => {
    if (!poll || !user || isVoting) return;

    setIsVoting(true);
    setPollError("");

    try {
      await removePollVote(post._id);

      await refreshPoll();

      setSelectedPollOptions([]);
    } catch (error) {
      console.error("Unable to remove poll vote:", error);

      setPollError(
        error instanceof Error
          ? error.message
          : "Unable to remove your vote. Please try again.",
      );
    } finally {
      setIsVoting(false);
    }
  };

  const media = Array.isArray(post.media) ? post.media : [];

  const hasSpoiler = Boolean(post.isSpoiler);
  const linkPreview = post.linkPreview;

  const isPollExpired = Boolean(
    poll?.isExpired ||
    (poll?.expiresAt && new Date(poll.expiresAt).getTime() <= Date.now()),
  );

  const hasVoted = Boolean(
    poll?.selectedOptionIds && poll.selectedOptionIds.length > 0,
  );

  const showPollResults = Boolean(hasVoted || isPollExpired);

  return (
    <article className="group rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 sm:p-6">
      {/* Author Information */}
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary/10 bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-xl transition-transform duration-300 group-hover:scale-105">
            {post.author.avatar ? (
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(post.author.name)
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-text sm:text-base">
              {post.author.name}
            </h3>

            <p className="mt-0.5 text-xs text-muted">
              {formatDate(post.createdAt)}
            </p>
          </div>
        </div>

        <button
          className="rounded-xl p-2 text-muted transition-all hover:bg-primary/10 hover:text-primary"
          aria-label="More options"
        >
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Post Content */}
      <div className="mt-5">
        {post.tag && (
          <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {post.tag}
          </span>
        )}

        <Link
          to={`/post/${post._id}`}
          className="mt-4 block text-lg font-bold leading-snug tracking-tight text-text transition-colors duration-200 hover:text-primary sm:text-xl"
        >
          {post.title}
        </Link>

        {/* Spoiler Content */}
        {hasSpoiler && !showSpoiler ? (
          <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-8 text-center">
            <EyeOff size={24} className="text-amber-500" />

            <div>
              <p className="font-semibold text-text">Spoiler hidden</p>

              <p className="mt-1 text-sm text-muted">
                {post.spoilerLabel || "This post contains spoilers."}
              </p>
            </div>

            <button
              onClick={() => setShowSpoiler(true)}
              className="rounded-lg bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-600 transition hover:bg-amber-500/20"
            >
              Show spoiler
            </button>
          </div>
        ) : (
          <>
            {hasSpoiler && (
              <button
                onClick={() => setShowSpoiler(false)}
                className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-amber-600 hover:text-amber-700"
              >
                <Eye size={15} />
                Hide spoiler
              </button>
            )}

            {post.content && (
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-muted">
                {post.content}
              </p>
            )}

            {/* Media Carousel */}
            {media.length > 0 && (
              <div className="relative mt-5 overflow-hidden rounded-2xl border border-border bg-surface">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/post/${post._id}/media/${activeMediaIndex}`)
                  }
                  aria-label={`View media ${activeMediaIndex + 1} full screen`}
                  className="block w-full cursor-zoom-in"
                >
                  {media[activeMediaIndex]?.type === "image" ? (
                    <img
                      src={media[activeMediaIndex].url}
                      alt={`Post attachment ${activeMediaIndex + 1}`}
                      loading="lazy"
                      className="mx-auto max-h-[450px] w-full object-contain"
                    />
                  ) : (
                    <video
                      src={media[activeMediaIndex]?.url}
                      poster={
                        media[activeMediaIndex]?.thumbnailUrl || undefined
                      }
                      preload="metadata"
                      className="mx-auto max-h-[450px] w-full object-contain"
                      controls
                      onClick={(event) => event.stopPropagation()}
                    >
                      Your browser does not support video playback.
                    </video>
                  )}
                </button>

                {/* Media Counter */}
                {media.length > 1 && (
                  <span className="absolute right-3 top-3 rounded-full bg-surface/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    {activeMediaIndex + 1} / {media.length}
                  </span>
                )}

                {/* Previous */}
                {media.length > 1 && activeMediaIndex > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveMediaIndex((previous) => previous - 1)
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/85"
                  >
                    <ChevronLeft size={23} />
                  </button>
                )}

                {/* Next */}
                {media.length > 1 && activeMediaIndex < media.length - 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveMediaIndex((previous) => previous + 1)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/85"
                  >
                    <ChevronRight size={23} />
                  </button>
                )}

                {/* Indicators */}
                {media.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-surface/50 px-3 py-2 backdrop-blur-sm">
                    {media.map((item, index) => (
                      <button
                        key={`${item.publicId}-${index}`}
                        type="button"
                        onClick={() => setActiveMediaIndex(index)}
                        aria-label={`View media ${index + 1}`}
                        aria-current={index === activeMediaIndex}
                        className={`h-2 rounded-full transition-all ${
                          index === activeMediaIndex
                            ? "w-5 bg-white"
                            : "w-2 bg-white/50 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Poll */}
            {poll && (
              <div className="mt-5 rounded-xl border border-border bg-app-bg p-4">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-bold text-text">{poll.question}</h4>

                  {poll.allowMultipleVotes && !showPollResults && (
                    <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                      Multiple choice
                    </span>
                  )}
                </div>

                {/* Poll Options */}
                <div className="mt-4 space-y-3">
                  {poll.options.map((option) => {
                    const percentage = Math.min(
                      100,
                      Math.max(0, option.percentage ?? 0),
                    );

                    const isSelected = selectedPollOptions.includes(option._id);

                    const isPreviouslySelected =
                      poll.selectedOptionIds?.includes(option._id) ?? false;

                    return (
                      <button
                        key={option._id}
                        type="button"
                        disabled={!user || isVoting || showPollResults}
                        onClick={() => handlePollOptionSelect(option._id)}
                        className={`relative w-full overflow-hidden rounded-xl border p-3 text-left transition ${
                          showPollResults
                            ? isPreviouslySelected
                              ? "border-primary/50 bg-primary/5"
                              : "border-border bg-surface"
                            : isSelected
                              ? "border-primary bg-primary/5"
                              : "border-border bg-surface hover:border-primary/40"
                        } disabled:cursor-default`}
                      >
                        {/* Result Bar */}
                        {showPollResults && (
                          <div
                            className="absolute inset-y-0 left-0 bg-primary/10 transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        )}

                        <div className="relative flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            {!showPollResults && (
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center border transition ${
                                  poll.allowMultipleVotes
                                    ? "rounded-md"
                                    : "rounded-full"
                                } ${
                                  isSelected
                                    ? "border-primary bg-primary text-white"
                                    : "border-muted/40"
                                }`}
                              >
                                {isSelected && <Check size={13} />}
                              </span>
                            )}

                            {showPollResults && isPreviouslySelected && (
                              <Check
                                size={17}
                                className="shrink-0 text-primary"
                              />
                            )}

                            <span className="break-words text-sm font-medium text-text">
                              {option.text}
                            </span>
                          </div>

                          {showPollResults && (
                            <span className="shrink-0 text-xs font-semibold text-text">
                              {percentage}%
                            </span>
                          )}
                        </div>

                        {showPollResults && (
                          <p className="relative mt-2 text-right text-xs text-muted">
                            {option.voteCount ?? 0} votes
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Poll Actions */}
                {!showPollResults && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleVote}
                      disabled={
                        !user || isVoting || selectedPollOptions.length === 0
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isVoting ? (
                        <>
                          <LoaderCircle size={17} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Vote"
                      )}
                    </button>

                    {!user && (
                      <p className="mt-2 text-center text-xs text-muted">
                        Log in to vote in this poll.
                      </p>
                    )}
                  </div>
                )}

                {/* Remove Vote */}
                {hasVoted && !isPollExpired && (
                  <button
                    type="button"
                    onClick={handleRemoveVote}
                    disabled={isVoting}
                    className="mt-3 w-full rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted transition hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-500 disabled:opacity-50"
                  >
                    {isVoting ? "Please wait..." : "Remove My Vote"}
                  </button>
                )}

                {/* Poll Error */}
                {pollError && (
                  <p className="mt-3 text-center text-xs font-medium text-red-500">
                    {pollError}
                  </p>
                )}

                {/* Poll Footer */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
                  <span>{poll.totalVotes ?? 0} total votes</span>

                  {isPollExpired ? (
                    <span className="font-semibold text-amber-600">
                      Poll ended
                    </span>
                  ) : poll.expiresAt ? (
                    <span>Ends {formatDate(poll.expiresAt)}</span>
                  ) : (
                    <span>No expiration</span>
                  )}
                </div>
              </div>
            )}

            {/* Hashtags */}
            {post.hashtags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {post.hashtags.map((hashtag, index) => (
                  <span
                    key={`${hashtag}-${index}`}
                    className="text-sm font-semibold text-primary"
                  >
                    {hashtag.startsWith("#") ? hashtag : `#${hashtag}`}
                  </span>
                ))}
              </div>
            )}

            {/* Mentions */}
            {post.mentions?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {post.mentions.map((mention, index) => {
                  const mentionUser = mention as unknown as
                    | string
                    | {
                        _id?: string;
                        username?: string;
                        name?: string;
                      };

                  const username =
                    typeof mentionUser === "string"
                      ? mentionUser.replace(/^@/, "")
                      : mentionUser.username || mentionUser.name || "";

                  if (!username) return null;

                  return (
                    <span
                      key={
                        typeof mentionUser === "string"
                          ? `${mentionUser}-${index}`
                          : mentionUser._id || `${username}-${index}`
                      }
                      className="text-sm font-medium text-blue-500"
                    >
                      @{username.replace(/^@/, "")}
                    </span>
                  );
                })}
              </div>
            )}

            {/* Link Preview */}
            {linkPreview?.url && (
              <a
                href={linkPreview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 block overflow-hidden rounded-xl border border-border transition hover:border-primary/40 hover:shadow-md"
              >
                {linkPreview.image && (
                  <img
                    src={linkPreview.image}
                    alt={linkPreview.title || "Link preview"}
                    loading="lazy"
                    className="max-h-52 w-full object-cover"
                  />
                )}

                <div className="p-4">
                  {linkPreview.siteName && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {linkPreview.siteName}
                    </p>
                  )}

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <h4 className="font-bold text-text">
                      {linkPreview.title || linkPreview.url}
                    </h4>

                    <ExternalLink size={16} className="shrink-0 text-muted" />
                  </div>

                  {linkPreview.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted">
                      {linkPreview.description}
                    </p>
                  )}

                  <p className="mt-2 truncate text-xs text-primary">
                    {linkPreview.url}
                  </p>
                </div>
              </a>
            )}
          </>
        )}
      </div>

      {/* Post Actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4 sm:gap-3">
        {/* Like Button */}
        <button
          onClick={handleLike}
          disabled={!user || isLiking}
          aria-label={isLiked ? "Unlike post" : "Like post"}
          aria-pressed={isLiked}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
            isLiked
              ? "bg-red-500/10 text-red-500"
              : "text-muted hover:bg-red-500/10 hover:text-red-500"
          }`}
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />

          {likeCount}
        </button>

        {/* Comment Button */}
        <button
          onClick={() => setShowComments((previous) => !previous)}
          aria-expanded={showComments}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
            showComments
              ? "bg-primary/10 text-primary"
              : "text-muted hover:bg-primary/10 hover:text-primary"
          }`}
        >
          <MessageCircle size={18} />
          {post.commentCount ?? comments.length}
        </button>

        {/* Bookmark Button */}
        <button
          onClick={toggleBookmark}
          disabled={!user || isSaving}
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark post"}
          aria-pressed={isBookmarked}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
            isBookmarked
              ? "bg-primary/10 text-primary"
              : "text-muted hover:bg-primary/10 hover:text-primary"
          }`}
        >
          <Bookmark size={18} fill={isBookmarked ? "currentColor" : "none"} />

          <span className="hidden sm:inline">
            {isBookmarked ? "Saved" : "Save"}
          </span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="ml-auto flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition-all duration-200 hover:bg-primary/10 hover:text-primary"
        >
          <Share2 size={18} />
          <span>{isCopied ? "Copied!" : "Share"}</span>
        </button>

        {/* Edit Button */}
        {onEdit && (
          <button
            onClick={() => onEdit(post._id)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-blue-500 transition hover:bg-blue-500/10"
          >
            <Pencil size={18} />
            <span>Edit</span>
          </button>
        )}

        {/* Delete Button */}
        {onDelete && (
          <button
            onClick={() => onDelete(post._id)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
          >
            <Trash2 size={18} />
            <span>Delete</span>
          </button>
        )}
      </div>

      {/* Comments Section */}
      {showComments && (
        <CommentSection
          comments={comments}
          onAddComment={(content, parentComment) =>
            onAddComment(post._id, content, parentComment)
          }
          onEditComment={onEditComment}
          onDeleteComment={onDeleteComment}
          onToggleCommentLike={onToggleCommentLike}
        />
      )}
    </article>
  );
}

export default PostCard;
