import { LoaderCircle, MessageCircle } from "lucide-react";

import CommentSection from "../ui/CommentSection";

import type { ApiComment } from "../../types/comment";

interface MediaViewerCommentsProps {
  comments: ApiComment[];
  commentCount: number;
  isLoading: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  onAddComment: (
    content: string,
    parentComment?: string | null,
  ) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  onToggleCommentLike: (commentId: string, isLiked: boolean) => void;
}

function MediaViewerComments({
  comments,
  commentCount,
  isLoading,
  sectionRef,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
}: MediaViewerCommentsProps) {
  return (
    <section
      ref={sectionRef}
      className="flex min-h-[300px] min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
    >
      {/* Discussion Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <MessageCircle size={20} className="text-primary" />

          <h3 className="font-bold text-text">Discussion</h3>
        </div>

        <span className="text-xs font-medium text-muted">
          {commentCount} comments
        </span>
      </div>

      {/* Scrollable Comments */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoaderCircle className="animate-spin text-primary" />
          </div>
        ) : (
          <CommentSection
            comments={comments}
            onAddComment={onAddComment}
            onEditComment={onEditComment}
            onDeleteComment={onDeleteComment}
            onToggleCommentLike={onToggleCommentLike}
          />
        )}
      </div>
    </section>
  );
}

export default MediaViewerComments;