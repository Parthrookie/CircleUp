import type { ComponentProps } from "react";

import {
  MessageCircle,
  Plus,
  X,
  PenLine,
  Lock,
  Send,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import CreatePost from "../../ui/CreatePost";
import PostCard from "../../ui/PostCard";
import CommunityPostList from "./CommunityPostList";

import type { ApiPost } from "../../../types/post";
import type { ApiComment } from "../../../types/comment";

import type {
  CreatePostInput,
  UpdatePostInput,
} from "../../../services/postService";

type PostCardProps = ComponentProps<typeof PostCard>;

interface DiscussionsSectionProps {
  communityId: string;
  joined: boolean;
  canViewDiscussions: boolean;
  existingRequest: boolean;

  showCreatePost: boolean;
  postToEdit: ApiPost | undefined;

  postActionError: string;
  discussionCount: number;

  posts: ApiPost[];
  comments: Record<string, ApiComment[]>;
  isLoadingPosts: boolean;

  currentUserId?: string;
  isOwner: boolean;
  isModerator: boolean;

  onToggleCreatePost: () => void;
  onCreatePost: (post: CreatePostInput) => Promise<void>;
  onUpdatePost: (post: UpdatePostInput) => Promise<void>;

  onCloseCreatePost: () => void;
  onCloseEditPost: () => void;
  onDismissError: () => void;
  onRequestJoin: () => void;

  onDeletePost: NonNullable<PostCardProps["onDelete"]>;
  onEditPost: NonNullable<PostCardProps["onEdit"]>;

  onAddComment: NonNullable<PostCardProps["onAddComment"]>;
  onEditComment: NonNullable<PostCardProps["onEditComment"]>;
  onDeleteComment: NonNullable<PostCardProps["onDeleteComment"]>;
  onToggleCommentLike: NonNullable<
    PostCardProps["onToggleCommentLike"]
  >;
}

function DiscussionsSection({
  communityId,
  joined,
  canViewDiscussions,
  existingRequest,
  showCreatePost,
  postToEdit,
  postActionError,
  discussionCount,
  posts,
  comments,
  isLoadingPosts,
  currentUserId,
  isOwner,
  isModerator,
  onToggleCreatePost,
  onCreatePost,
  onUpdatePost,
  onCloseCreatePost,
  onCloseEditPost,
  onDismissError,
  onRequestJoin,
  onDeletePost,
  onEditPost,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onToggleCommentLike,
}: DiscussionsSectionProps) {
  return (
    <section className="min-w-0 space-y-6 lg:col-span-2">
      {canViewDiscussions ? (
        <>
          {/* Feed Header */}

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MessageCircle size={19} />
                </div>

                <h2 className="text-2xl font-bold">Discussions</h2>
              </div>

              <p className="mt-2 text-sm text-muted">
                Connect, share ideas and learn from the community.
              </p>
            </div>

            {joined && (
              <button
                onClick={onToggleCreatePost}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                {showCreatePost ? (
                  <>
                    <X size={17} />
                    Close
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Create Post
                  </>
                )}
              </button>
            )}
          </div>

          {/* Post Error */}

          {postActionError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
              <AlertTriangle size={17} />
              <span>{postActionError}</span>

              <button
                onClick={onDismissError}
                className="ml-auto"
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Create Post Form */}

          {showCreatePost && joined && (
            <div className="overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <PenLine size={18} />
                </div>

                <div>
                  <h3 className="font-bold">Create a Discussion</h3>

                  <p className="text-xs text-muted">
                    Share something with your community.
                  </p>
                </div>
              </div>

              <CreatePost
                communityId={communityId}
                onSubmit={onCreatePost}
                onClose={onCloseCreatePost}
              />
            </div>
          )}

          {/* Edit Post Form */}

          {postToEdit && (
            <div className="overflow-hidden rounded-2xl border border-primary/30 bg-surface p-4 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <PenLine size={18} />
                </div>

                <div>
                  <h3 className="font-bold">Edit Discussion</h3>

                  <p className="text-xs text-muted">
                    Update your discussion details.
                  </p>
                </div>
              </div>

              <CreatePost
                key={postToEdit._id}
                communityId={communityId}
                initialPost={postToEdit}
                onSubmit={onUpdatePost}
                onClose={onCloseEditPost}
              />
            </div>
          )}

          {/* Discussion Count */}

          <div className="flex items-center justify-between border-b border-border pb-3">
            <p className="text-sm font-semibold text-text">
              All Discussions
            </p>

            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {discussionCount} Posts
            </span>
          </div>

          {/* Post List */}

          <CommunityPostList
            posts={posts}
            comments={comments}
            isLoading={isLoadingPosts}
            currentUserId={currentUserId}
            isOwner={isOwner}
            isModerator={isModerator}
            joined={joined}
            onDeletePost={onDeletePost}
            onEditPost={onEditPost}
            onAddComment={onAddComment}
            onEditComment={onEditComment}
            onDeleteComment={onDeleteComment}
            onToggleCommentLike={onToggleCommentLike}
            onCreatePost={() => {
              onToggleCreatePost();
            }}
          />
        </>
      ) : (
        /* Private Community Locked State */

        <div className="rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Lock size={34} />
          </div>

          <h2 className="mt-6 text-2xl font-bold">
            This Community is Private
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            Discussions and posts are visible only to approved members.
            Request to join this community to participate in conversations
            and connect with its members.
          </p>

          {existingRequest ? (
            <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-600">
              <CheckCircle2 size={18} />
              Your request is pending
            </div>
          ) : (
            <button
              onClick={onRequestJoin}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              <Send size={17} />
              Request to Join
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default DiscussionsSection;