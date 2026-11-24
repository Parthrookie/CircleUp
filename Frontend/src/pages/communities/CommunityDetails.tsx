import { useParams, Link } from "react-router-dom";
import { useCommunities } from "../../context/CommunityContext";
import { useAuth } from "../../context/AuthContext";
import { useCallback, useEffect, useState } from "react";

import JoinRequestsSection from "../../components/communityDetails/JoinRequests/JoinRequestsSection";
import DiscussionsSection from "../../components/communityDetails/Discussions/DiscussionsSection";
import { useCommunityMembership } from "../../hooks/Community/useCommunityMembership";
import CommunityMembership from "../../components/communityDetails/Membership/CommunityMembership";
import { useCommunityPosts } from "../../hooks/Community/useCommunityPosts";
import CommunitySidebar from "../../components/communityDetails/Sidebar/CommunitySidebar";
import CommunityPageState from "../../components/communityDetails/CommunityPageState";
import CommunityManagement from "../../components/communityDetails/CommunityManagement/CommunityManagement";

import type { Community } from "../../types/community";

import { ArrowLeft, X, CheckCircle2 } from "lucide-react";

import { getCommunityById } from "../../services/communityService";

import {
  type CreatePostInput,
  type UpdatePostInput,
} from "../../services/postService";

import { usePostComments } from "../../hooks/Comment/usePostComments";

const COMMUNITY_ICONS = [
  "🌟",
  "🎌",
  "💻",
  "🎨",
  "🎮",
  "📚",
  "📸",
  "💪",
  "🎧",
  "🚀",
  "🌍",
  "⚽",
  "🍕",
  "🐱",
  "🎬",
  "💡",
  "🌱",
  "🏆",
  "🧠",
  "✨",
];

// --------------------------------------------------
// Community Details Content
// --------------------------------------------------

function CommunityDetailsContent({
  communityId,
}: {
  communityId: string | undefined;
}) {
  const { user } = useAuth();

  const { isJoined } = useCommunities();

  const [community, setCommunity] = useState<Community>();

  const [isCommunityLoading, setIsCommunityLoading] = useState(true);
  const [communityLoadError, setCommunityLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const handleJoinRequestError = useCallback((message: string) => {
    setActionError(message);
  }, []);

  const [successMessage, setSuccessMessage] = useState("");

  // --------------------------------------------------
  // Load Community
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadCommunity = async () => {
      if (!communityId) {
        setCommunityLoadError("Invalid community ID.");
        setIsCommunityLoading(false);
        return;
      }

      setIsCommunityLoading(true);

      try {
        const response = await getCommunityById(communityId);

        if (isMounted) {
          setCommunity(response.community);
          setCommunityLoadError("");
        }
      } catch (error) {
        if (isMounted) {
          setCommunity(undefined);

          setCommunityLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load community.",
          );
        }
      } finally {
        if (isMounted) {
          setIsCommunityLoading(false);
        }
      }
    };

    loadCommunity();

    return () => {
      isMounted = false;
    };
  }, [communityId]);

  const currentUserId = user?.id;

  // --------------------------------------------------
  // Membership
  // --------------------------------------------------

  const contextJoined = community ? isJoined(community._id) : false;

  const isOwner = Boolean(
    community?.owner?._id &&
    currentUserId &&
    community.owner._id === currentUserId,
  );

  const isListedMember =
    community?.members.some(
      (member) => String(member.user?._id ?? member.user) === currentUserId,
    ) ?? false;

  const joined =
    Boolean(community?.isJoined) || contextJoined || isOwner || isListedMember;

  const isModerator =
    community?.members.some(
      (member) =>
        String(member.user?._id ?? member.user) === currentUserId &&
        member.role === "moderator",
    ) ?? false;

  const isPrivate = community?.privacy === "private";

  const canViewDiscussions = !isPrivate || joined;

  const existingRequest =
    Boolean(community?.hasRequestedToJoin) ||
    (community?.joinRequests.some(
      (request) => String(request.user?._id ?? request.user) === currentUserId,
    ) ??
      false);

  // --------------------------------------------------
  // Post and Comment State
  // --------------------------------------------------
  const {
    communityPosts,
    setCommunityPosts,
    communityComments,
    setCommunityComments,
    isLoadingPosts,
    postActionError,
    setPostActionError,
    handleCreatePost: createPost,
    handleUpdatePost: updatePost,
    handleDeletePost: deletePost,
  } = useCommunityPosts(community?._id, canViewDiscussions, community?.name);

  const [showCreatePost, setShowCreatePost] = useState(false);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  const {
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    handleToggleCommentLike,
  } = usePostComments({
    getPost: (postId) => communityPosts.find((post) => post._id === postId),

    updateComments: (postId, updater) => {
      setCommunityComments((previous) => ({
        ...previous,
        [postId]: updater(previous[postId] ?? []),
      }));
    },

    updateCommentCount: (postId, difference) => {
      setCommunityPosts((previous) =>
        previous.map((post) =>
          post._id === postId
            ? {
                ...post,
                commentCount: Math.max(
                  0,
                  (post.commentCount ??
                    communityComments[postId]?.length ??
                    0) + difference,
                ),
              }
            : post,
        ),
      );
    },
  });


  
  // --------------------------------------------------
  // Refresh Community
  // --------------------------------------------------

  

  const refreshCommunity = async () => {
    if (!communityId) return;

    try {
      const response = await getCommunityById(communityId);
      setCommunity(response.community);
    } catch (error) {
      console.error("Failed to refresh community:", error);
    }
  };

// --------------------------------------------------
// Community Membership Handler
// --------------------------------------------------

const {
  handleCommunityMembership,
  isProcessingMembership,
} = useCommunityMembership({
  community,
  joined,
  isPrivate,
  existingRequest,
  refreshCommunity,
  onCommunityUpdated: setCommunity,
  onSuccess: setSuccessMessage,
  onError: setActionError,
});

  // --------------------------------------------------
  // Create Post
  // --------------------------------------------------

  const handleCreatePost = async (newPost: CreatePostInput) => {
    await createPost(newPost);
    setShowCreatePost(false);
  };

  // --------------------------------------------------
  // Delete Post
  // --------------------------------------------------

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePost(postId);
    } catch (error) {
      console.error("Unable to delete post:", error);
    }
  };

  // --------------------------------------------------
  // Edit Post
  // --------------------------------------------------

  const handleEditPost = (postId: string) => {
    setEditingPostId(postId);
    setShowCreatePost(false);
    setPostActionError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // Update Post
  // --------------------------------------------------

  const handleUpdatePost = async (fields: UpdatePostInput) => {
    if (!editingPostId) return;

    await updatePost(editingPostId, fields);

    setEditingPostId(null);
  };

  // --------------------------------------------------
  // Add Comment
  // --------------------------------------------------

  const postToEdit = communityPosts.find((post) => post._id === editingPostId);

  // --------------------------------------------------
  // Community Not Found
  // --------------------------------------------------

  if (isCommunityLoading || !community) {
    return (
      <CommunityPageState
        isLoading={isCommunityLoading}
        error={communityLoadError}
        actionError={actionError}
      />
    );
  }
  // --------------------------------------------------
  // Main UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-app-bg text-text">
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* Back Navigation */}

        <Link
          to="/explore"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft size={18} />
          Back to Explore
        </Link>

        {/* Success Message */}

        {successMessage && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-600">
            <CheckCircle2 size={18} />
            {successMessage}

            <button
              onClick={() => setSuccessMessage("")}
              className="ml-auto"
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* ==========================================
    COMMUNITY MANAGEMENT
========================================== */}

        <CommunityManagement
          community={community}
          onCommunityUpdated={setCommunity}
          communityPostIds={communityPosts.map((post) => post._id)}
          isPrivate={isPrivate}
          joined={joined}
          isOwner={isOwner}
          canViewDiscussions={canViewDiscussions}
          discussionCount={communityPosts.length}
          membershipControl={
            <CommunityMembership
              isPrivate={isPrivate}
              joined={joined}
              isOwner={isOwner}
              existingRequest={existingRequest}
              isProcessingMembership={isProcessingMembership}
              onMembershipClick={handleCommunityMembership}
            />
          }
          onSuccess={setSuccessMessage}
        />

        {/* ==========================================
            PENDING JOIN REQUESTS
        ========================================== */}

        {isOwner && isPrivate && (
          <JoinRequestsSection
            communityId={community._id}
            onRequestsUpdated={async (action) => {
              setActionError("");
              setSuccessMessage("");

              await refreshCommunity();

              setSuccessMessage(
                action === "approve"
                  ? "Join request approved."
                  : "Join request rejected.",
              );
            }}
            onError={handleJoinRequestError}
          />
        )}

        {/* ==========================================
            MAIN CONTENT
        ========================================== */}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-3">
          {/* DISCUSSION FEED */}
          <DiscussionsSection
            communityId={community._id}
            joined={joined}
            canViewDiscussions={canViewDiscussions}
            existingRequest={existingRequest}
            showCreatePost={showCreatePost}
            postToEdit={postToEdit}
            postActionError={postActionError}
            discussionCount={communityPosts.length}
            posts={communityPosts}
            comments={communityComments}
            isLoadingPosts={isLoadingPosts}
            currentUserId={user?.id}
            isOwner={isOwner}
            isModerator={isModerator}
            onToggleCreatePost={() => {
              setEditingPostId(null);
              setPostActionError("");
              setShowCreatePost((previous) => !previous);
            }}
            onCreatePost={handleCreatePost}
            onUpdatePost={handleUpdatePost}
            onCloseCreatePost={() => setShowCreatePost(false)}
            onCloseEditPost={() => setEditingPostId(null)}
            onDismissError={() => setPostActionError("")}
            onRequestJoin={handleCommunityMembership}
            onDeletePost={handleDeletePost}
            onEditPost={handleEditPost}
            onAddComment={(postId, content, parentComment) =>
              handleAddComment(postId, content, parentComment)
            }
            onEditComment={(commentId, content) => {
              const postId = Object.keys(communityComments).find((id) =>
                communityComments[id].some(
                  (comment) => comment._id === commentId,
                ),
              );

              if (postId) {
                handleEditComment(commentId, content, postId);
              }
            }}
            onDeleteComment={(commentId) => {
              const postId = Object.keys(communityComments).find((id) =>
                communityComments[id].some(
                  (comment) => comment._id === commentId,
                ),
              );

              if (postId) {
                handleDeleteComment(commentId, postId);
              }
            }}
            onToggleCommentLike={(commentId, isLiked) => {
              const postId = Object.keys(communityComments).find((id) =>
                communityComments[id].some(
                  (comment) => comment._id === commentId,
                ),
              );

              if (postId) {
                handleToggleCommentLike(commentId, postId, isLiked);
              }
            }}
          />

          {/* ==========================================
              COMMUNITY SIDEBAR
          ========================================== */}

          {/* ==========================================
    COMMUNITY SIDEBAR
========================================== */}

          <CommunitySidebar
            community={community}
            canViewDiscussions={canViewDiscussions}
            discussionCount={communityPosts.length}
            isPrivate={isPrivate}
            currentUserId={currentUserId}
            isOwner={isOwner}
            onRoleUpdated={async (action) => {
              setActionError("");
              setSuccessMessage("");

              await refreshCommunity();

              setSuccessMessage(
                action === "promote"
                  ? "Member promoted to moderator."
                  : "Moderator demoted to member.",
              );
            }}
            onError={(message) => setActionError(message)}
          />
        </div>
      </main>
    </div>
  );
}

// --------------------------------------------------
// Main Component
// --------------------------------------------------

function CommunityDetails() {
  const { id } = useParams<{ id: string }>();

  return <CommunityDetailsContent key={id} communityId={id} />;
}

export default CommunityDetails;
