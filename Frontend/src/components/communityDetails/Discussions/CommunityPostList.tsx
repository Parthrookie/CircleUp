import type { ComponentProps } from "react";

import { Plus, Sparkles } from "lucide-react";

import PostCard from "../../ui/PostCard";

import type { ApiPost } from "../../../types/post";
import type { ApiComment } from "../../../types/comment";

type PostCardProps = ComponentProps<typeof PostCard>;

interface CommunityPostListProps {
  posts: ApiPost[];
  comments: Record<string, ApiComment[]>;

  isLoading: boolean;

  currentUserId?: string;
  isOwner: boolean;
  isModerator: boolean;
  joined: boolean;

  onDeletePost: NonNullable<PostCardProps["onDelete"]>;
  onEditPost: NonNullable<PostCardProps["onEdit"]>;

  onAddComment: NonNullable<PostCardProps["onAddComment"]>;
  onEditComment: NonNullable<PostCardProps["onEditComment"]>;
  onDeleteComment: NonNullable<PostCardProps["onDeleteComment"]>;
  onToggleCommentLike: NonNullable<
    PostCardProps["onToggleCommentLike"]
  >;

  onCreatePost: () => void;
}

function CommunityPostList({
  posts,
  comments,
  isLoading,
  currentUserId,
  isOwner,
  isModerator,
  joined,
  onDeletePost,
  onEditPost,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
  onCreatePost,
}: CommunityPostListProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
        <p className="text-sm font-medium text-muted">
          Loading discussions...
        </p>
      </div>
    );
  }

  if (posts.length > 0) {
    return (
      <div className="space-y-6">
        {posts.map((post) => {
          const isPostAuthor = post.author._id === currentUserId;

          const canDeletePost =
            isOwner || isModerator || isPostAuthor;

          return (
            <PostCard
              key={post._id}
              post={post}
              onDelete={canDeletePost ? onDeletePost : undefined}
              onEdit={isPostAuthor ? onEditPost : undefined}
              comments={comments[post._id] ?? []}
              onAddComment={onAddComment}
              onEditComment={onEditComment}
              onDeleteComment={onDeleteComment}
              onToggleCommentLike={onToggleCommentLike}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Sparkles size={30} />
      </div>

      <h3 className="mt-5 text-xl font-bold">
        No discussions yet
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
        This community is waiting for its first conversation.
        Share your thoughts and get things started!
      </p>

      {joined && (
        <button
          onClick={onCreatePost}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Plus size={17} />
          Start a Discussion
        </button>
      )}
    </div>
  );
}

export default CommunityPostList;