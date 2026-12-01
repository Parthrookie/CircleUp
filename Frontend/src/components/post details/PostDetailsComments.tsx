import { MessageCircle } from "lucide-react";
import type { RefObject } from "react";

import CommentSection from "../ui/CommentSection";
import type { ApiComment } from "../../types/comment";

interface PostDetailsCommentsProps {
  comments: ApiComment[];
  onAddComment: (
    content: string,
    parentComment?: string,
  ) => void;
  onEditComment: (
    commentId: string,
    content: string,
  ) => void;
  onDeleteComment: (commentId: string) => void;
  onToggleCommentLike: (
    commentId: string,
    isLiked: boolean,
  ) => void;
  sectionRef: RefObject<HTMLElement | null>;
}

function PostDetailsComments({
  comments,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
  sectionRef,
}: PostDetailsCommentsProps) {
  return (
    <section
      ref={sectionRef}
      className="mt-8 scroll-mt-24 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-8"
    >
      {/* Comments Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-text sm:text-2xl">
            Discussion
          </h2>

          <p className="mt-1 text-sm text-muted">
            Share your thoughts with the community.
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MessageCircle size={21} />
        </div>
      </div>

      {/* Comments */}
      <CommentSection
        comments={comments}
        onAddComment={onAddComment}
        onEditComment={onEditComment}
        onDeleteComment={onDeleteComment}
        onToggleCommentLike={onToggleCommentLike}
      />
    </section>
  );
}

export default PostDetailsComments;
