import { useMemo, useState, type FormEvent } from "react";
import {
  Send,
  MessageCircle,
  CornerDownRight,
  Heart,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import type { ApiComment } from "../../types/comment";
import { useAuth } from "../../context/AuthContext";

interface CommentSectionProps {
  comments: ApiComment[];
  onAddComment: (content: string, parentComment?: string) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  onToggleCommentLike: (commentId: string, isLiked: boolean) => void;
}

interface CommentNode {
  comment: ApiComment;
  replies: CommentNode[];
}

function getInitials(name?: string) {
  if (!name) return "U";

  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getParentId(parent: ApiComment["parentComment"]): string | null {
  if (!parent) return null;

  if (typeof parent === "string") {
    return parent;
  }

  return (parent as { _id: string })._id;
}

function getLikeUserId(like: unknown): string {
  if (typeof like === "string") return like;

  if (like && typeof like === "object" && "_id" in like) {
    return String((like as { _id: string })._id);
  }

  return "";
}

function formatCommentDate(date: string) {
  const commentDate = new Date(date);
  const now = new Date();
  const difference = now.getTime() - commentDate.getTime();

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return commentDate.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year:
      commentDate.getFullYear() !== now.getFullYear()
        ? "numeric"
        : undefined,
  });
}

function getCommentTree(comments: ApiComment[]): CommentNode[] {
  const nodes = new Map<string, CommentNode>();

  comments.forEach((comment) => {
    nodes.set(comment._id, {
      comment,
      replies: [],
    });
  });

  const roots: CommentNode[] = [];

  comments.forEach((comment) => {
    const node = nodes.get(comment._id)!;
    const parentId = getParentId(comment.parentComment);
    const parent = parentId ? nodes.get(parentId) : undefined;

    if (parent && parent.comment._id !== comment._id) {
      parent.replies.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

function CommentAvatar({
  avatar,
  name,
}: {
  avatar?: string;
  name?: string;
}) {
  return (
    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
      {avatar ? (
        <img
          src={avatar}
          alt={name || "User"}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

function CommentItem({
  node,
  currentUserId,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
}: {
  node: CommentNode;
  currentUserId?: string;
  onAddComment: (content: string, parentComment?: string) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  onToggleCommentLike: (commentId: string, isLiked: boolean) => void;
}) {
  const { comment, replies } = node;

  const [replying, setReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const authorId = comment.author._id;
  const isAuthor = Boolean(currentUserId && authorId === currentUserId);

  const isLiked = Boolean(
    currentUserId &&
      comment.likes?.some(
        (like) => getLikeUserId(like) === currentUserId,
      ),
  );

  const likeCount = comment.likes?.length ?? 0;

  const handleReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = replyContent.trim();
    if (!content) return;

    onAddComment(content, comment._id);
    setReplyContent("");
    setReplying(false);
  };

  const handleEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = editContent.trim();
    if (!content) return;

    onEditComment(comment._id, content);
    setEditing(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <CommentAvatar
          avatar={comment.author.avatar}
          name={comment.author.name}
        />

        <div className="min-w-0 flex-1">
          <div className="rounded-2xl bg-surface-hover/60 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-semibold text-text">
                {comment.author.name}
              </span>

              {comment.author.username && (
                <span className="text-xs text-text-muted">
                  @{comment.author.username}
                </span>
              )}

              <span className="text-xs text-text-muted">
                · {formatCommentDate(comment.createdAt)}
              </span>

              {comment.isEdited && (
                <span className="text-xs text-text-muted">(edited)</span>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleEdit} className="mt-3 space-y-2">
                <textarea
                  value={editContent}
                  onChange={(event) => setEditContent(event.target.value)}
                  maxLength={2000}
                  rows={3}
                  autoFocus
                  className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setEditContent(comment.content);
                    }}
                    className="rounded-lg px-3 py-1.5 text-xs text-text-muted hover:bg-surface-hover"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={!editContent.trim()}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-text">
                {comment.content}
              </p>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-4 px-2">
            <button
              type="button"
              onClick={() => onToggleCommentLike(comment._id, isLiked)}
              className={`flex items-center gap-1.5 text-xs transition-colors ${
                isLiked
                  ? "font-semibold text-rose-500"
                  : "text-text-muted hover:text-rose-500"
              }`}
            >
              <Heart
                size={14}
                className={isLiked ? "fill-current" : ""}
              />
              {likeCount > 0 ? likeCount : "Like"}
            </button>

            <button
              type="button"
              onClick={() => setReplying((previous) => !previous)}
              className="flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-primary"
            >
              <MessageCircle size={14} />
              Reply
            </button>

            {isAuthor && !editing && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setEditContent(comment.content);
                    setReplying(false);
                  }}
                  className="flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-primary"
                >
                  <Pencil size={13} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteComment(comment._id)}
                  className="flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-red-500"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </>
            )}
          </div>

          {replying && (
            <form onSubmit={handleReply} className="mt-3 flex gap-2">
              <textarea
                value={replyContent}
                onChange={(event) => setReplyContent(event.target.value)}
                placeholder={`Reply to ${comment.author.name}...`}
                maxLength={2000}
                rows={2}
                autoFocus
                className="min-w-0 flex-1 resize-none rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary"
              />

              <div className="flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={!replyContent.trim()}
                  className="rounded-xl bg-primary p-2.5 text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  aria-label="Send reply"
                >
                  <Send size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReplying(false);
                    setReplyContent("");
                  }}
                  className="rounded-xl p-2.5 text-text-muted hover:bg-surface-hover"
                  aria-label="Cancel reply"
                >
                  <X size={15} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {replies.length > 0 && (
        <div className="ml-5 space-y-4 border-l border-border pl-4">
          {replies.map((reply) => (
            <CommentItem
              key={reply.comment._id}
              node={reply}
              currentUserId={currentUserId}
              onAddComment={onAddComment}
              onEditComment={onEditComment}
              onDeleteComment={onDeleteComment}
              onToggleCommentLike={onToggleCommentLike}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CommentSection({

  comments,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
}: CommentSectionProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState("");

  const currentUserId = user?.id;

  const commentTree = useMemo(
    () => getCommentTree(comments),
    [comments],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = newComment.trim();
    if (!content) return;

    onAddComment(content);
    setNewComment("");
  };

  return (
    <div className="mt-5 border-t border-border pt-5">
      <div className="mb-4 flex items-center gap-2">
        <MessageCircle size={18} className="text-primary" />

        <h3 className="text-sm font-semibold text-text">
          Conversation
        </h3>

        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          {comments.length}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 flex gap-3">
        <CommentAvatar
          avatar={user?.avatar}
          name={user?.name}
        />

        <div className="min-w-0 flex-1">
          <textarea
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            placeholder="Share your thoughts..."
            maxLength={2000}
            rows={2}
            className="w-full resize-none rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text outline-none transition-colors placeholder:text-text-muted focus:border-primary"
          />

          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-text-muted">
              {newComment.length}/2000
            </span>

            <button
              type="submit"
              disabled={!newComment.trim()}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={14} />
              Comment
            </button>
          </div>
        </div>
      </form>

      {commentTree.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <MessageCircle size={22} className="text-primary" />
          </div>

          <p className="text-sm font-medium text-text">
            No comments yet
          </p>

          <p className="mt-1 text-xs text-text-muted">
            Be the first to join the conversation.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {commentTree.map((node) => (
            <CommentItem
              key={node.comment._id}
              node={node}
              currentUserId={currentUserId}
              onAddComment={onAddComment}
              onEditComment={onEditComment}
              onDeleteComment={onDeleteComment}
              onToggleCommentLike={onToggleCommentLike}
            />
          ))}
        </div>
      )}
    </div>
  );
}