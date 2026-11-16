import { useParams, Link, useNavigate } from "react-router-dom";
import { useCommunities } from "../../context/CommunityContext";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";

import CreatePost from "../../components/ui/CreatePost";
import PostCard from "../../components/ui/PostCard";


import type { ApiComment } from "../../types/comment";
import type { ApiPost } from "../../types/post";
import type { Community, CommunityJoinRequest } from "../../types/community";

import { categories } from "../../data/communities";

import {
  Users,
  CalendarDays,
  ShieldCheck,
  ArrowLeft,
  Plus,
  MessageCircle,
  Sparkles,
  PenLine,
  X,
  Lock,
  Send,
  CheckCircle2,
  Settings,
  Edit3,
  Trash2,
  Save,
  Palette,
  ChevronDown,
  AlertTriangle,
  Globe2,
} from "lucide-react";

import {
  addActivity,
  removePostActivities,
  getSavedPosts,
} from "../../utils/activity";

import {
  getCommunityById,
  updateCommunity,
  deleteCommunity,
  requestToJoinCommunity,
  getJoinRequests,
  approveJoinRequest,
  rejectJoinRequest,
  promoteMember,
  demoteModerator,
} from "../../services/communityService";

import {
  getCommunityPosts,
  createPost,
  updatePost,
  deletePost,
  type CreatePostInput,
  type UpdatePostInput,
} from "../../services/postService";

import { getPostComments } from "../../services/commentService";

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

const BANNER_OPTIONS = [
  "linear-gradient(135deg, #7c3aed, #312e81)",
  "linear-gradient(135deg, #2563eb, #1e3a8a)",
  "linear-gradient(135deg, #db2777, #831843)",
  "linear-gradient(135deg, #059669, #064e3b)",
  "linear-gradient(135deg, #ea580c, #7c2d12)",
  "linear-gradient(135deg, #0891b2, #164e63)",
  "linear-gradient(135deg, #4f46e5, #7e22ce)",
  "linear-gradient(135deg, #be123c, #881337)",
];

// --------------------------------------------------
// Helper Functions
// --------------------------------------------------

function formatCreatedDate(date?: string) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

// --------------------------------------------------
// Community Details Content
// --------------------------------------------------

function CommunityDetailsContent({
  communityId,
}: {
  communityId: string | undefined;
}) {
  const navigate = useNavigate();

  const { user } = useAuth();

  const { joinCommunity, leaveCommunity, isJoined } = useCommunities();

  const [community, setCommunity] = useState<Community>();

  const [isCommunityLoading, setIsCommunityLoading] = useState(true);
  const [communityLoadError, setCommunityLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const [updatingMemberId, setUpdatingMemberId] = useState<string | null>(null);

  const [pendingJoinRequests, setPendingJoinRequests] = useState<
    CommunityJoinRequest[]
  >([]);

  const [isLoadingJoinRequests, setIsLoadingJoinRequests] = useState(false);

  const [updatingJoinRequestUserId, setUpdatingJoinRequestUserId] = useState<
    string | null
  >(null);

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

  const [communityPosts, setCommunityPosts] = useState<ApiPost[]>([]);

  const [communityComments, setCommunityComments] = useState<
    Record<string, ApiComment[]>
  >({});

  const [isLoadingPosts, setIsLoadingPosts] = useState(false);

  const [postActionError, setPostActionError] = useState("");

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
  // Load Posts and Their Comments from Backend
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadPosts = async () => {
      if (!community?._id || !joined) {
        setCommunityPosts([]);
        setCommunityComments({});
        setIsLoadingPosts(false);
        setPostActionError("");
        return;
      }

      setIsLoadingPosts(true);
      setPostActionError("");

      try {
        const response = await getCommunityPosts(community._id);

        if (!isMounted) return;

        const fetchedPosts = response.posts ?? [];

        setCommunityPosts(fetchedPosts);

        // Load comments for the posts currently displayed.
        const commentResults = await Promise.all(
          fetchedPosts.map(async (post) => {
            try {
              const commentResponse = await getPostComments(post._id);

              return {
                postId: post._id,
                comments: commentResponse.comments ?? [],
              };
            } catch (error) {
              console.error(
                `Unable to load comments for post ${post._id}:`,
                error,
              );

              return {
                postId: post._id,
                comments: [],
              };
            }
          }),
        );

        if (!isMounted) return;

        const commentsMap: Record<string, ApiComment[]> = {};

        commentResults.forEach((result) => {
          commentsMap[result.postId] = result.comments;
        });

        setCommunityComments(commentsMap);
      } catch (error) {
        if (isMounted) {
          setCommunityPosts([]);
          setCommunityComments({});

          setPostActionError(
            error instanceof Error
              ? error.message
              : "Unable to load community discussions.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingPosts(false);
        }
      }
    };

    loadPosts();

    return () => {
      isMounted = false;
    };
  }, [community?._id, joined]);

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
  // Management UI
  // --------------------------------------------------

  const [showManagePanel, setShowManagePanel] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editIcon, setEditIcon] = useState("");
  const [editBanner, setEditBanner] = useState("");
  const [editRules, setEditRules] = useState<string[]>([]);
  const [newRule, setNewRule] = useState("");

  const [editError, setEditError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // --------------------------------------------------
  // Load Pending Join Requests
  // --------------------------------------------------

  useEffect(() => {
    if (!isOwner || !isPrivate || !community?._id) {
      setPendingJoinRequests([]);
      return;
    }

    let isMounted = true;

    const loadJoinRequests = async () => {
      setIsLoadingJoinRequests(true);

      try {
        const response = await getJoinRequests(community._id);

        if (isMounted) {
          setPendingJoinRequests(response.joinRequests ?? []);
        }
      } catch (error) {
        if (isMounted) {
          setActionError(
            error instanceof Error
              ? error.message
              : "Unable to load join requests.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingJoinRequests(false);
        }
      }
    };

    loadJoinRequests();

    return () => {
      isMounted = false;
    };
  }, [isOwner, isPrivate, community?._id]);

  // --------------------------------------------------
  // Approve / Reject Join Requests
  // --------------------------------------------------

  const handleJoinRequestDecision = async (
    requestedUserId: string,
    action: "approve" | "reject",
  ) => {
    if (!community || !isOwner) return;

    setUpdatingJoinRequestUserId(requestedUserId);
    setActionError("");
    setSuccessMessage("");

    try {
      if (action === "approve") {
        await approveJoinRequest(community._id, requestedUserId);
        setSuccessMessage("Join request approved.");
      } else {
        await rejectJoinRequest(community._id, requestedUserId);
        setSuccessMessage("Join request rejected.");
      }

      const [communityResponse, requestsResponse] = await Promise.all([
        getCommunityById(community._id),
        getJoinRequests(community._id),
      ]);

      setCommunity(communityResponse.community);
      setPendingJoinRequests(requestsResponse.joinRequests ?? []);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update the join request.",
      );
    } finally {
      setUpdatingJoinRequestUserId(null);
    }
  };

  // --------------------------------------------------
  // Initialize Edit Form
  // --------------------------------------------------

  const openManagePanel = () => {
    if (!community || !isOwner) return;

    setEditName(community.name);
    setEditDescription(community.description);
    setEditCategory(community.category);
    setEditIcon(community.icon);
    setEditBanner(community.banner ?? BANNER_OPTIONS[0]);
    setEditRules([...(community.rules ?? [])]);

    setEditError("");
    setSuccessMessage("");
    setShowManagePanel(true);
  };

  // --------------------------------------------------
  // Save Community Details
  // --------------------------------------------------

  const handleSaveCommunity = async () => {
    if (!community || !isOwner) return;

    if (!editName.trim()) {
      setEditError("Community name is required.");
      return;
    }

    if (editName.trim().length > 40) {
      setEditError("Community name cannot exceed 40 characters.");
      return;
    }

    if (!editDescription.trim()) {
      setEditError("Community description is required.");
      return;
    }

    if (editDescription.trim().length > 300) {
      setEditError("Description cannot exceed 300 characters.");
      return;
    }

    try {
      const response = await updateCommunity(community._id, {
        name: editName.trim(),
        description: editDescription.trim(),
        category: editCategory,
        icon: editIcon,
        banner: editBanner,
        rules: editRules.filter((rule) => rule.trim() !== ""),
      });

      setCommunity(response.community);
      setShowManagePanel(false);
      setEditError("");
      setSuccessMessage("Community details updated successfully!");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : "Unable to update community.",
      );
    }
  };

  // --------------------------------------------------
  // Add Community Rule
  // --------------------------------------------------

  const handleAddRule = () => {
    const trimmedRule = newRule.trim();

    if (!trimmedRule) return;

    if (editRules.length >= 10) {
      setEditError("You can add a maximum of 10 rules.");
      return;
    }

    setEditRules((previous) => [...previous, trimmedRule]);

    setNewRule("");
    setEditError("");
  };

  // --------------------------------------------------
  // Remove Community Rule
  // --------------------------------------------------

  const handleRemoveRule = (index: number) => {
    setEditRules((previous) =>
      previous.filter((_, ruleIndex) => ruleIndex !== index),
    );
  };

  // --------------------------------------------------
  // Delete Community
  // --------------------------------------------------

  const handleDeleteCommunity = async () => {
    if (!community || !isOwner) return;

    try {
      await deleteCommunity(community._id);

      localStorage.removeItem(`circleUpPosts-${community._id}`);
      localStorage.removeItem(`circleUpComments-${community._id}`);

      // Remove this community's post activities.
      communityPosts.forEach((post) => {
        removePostActivities(post._id, community._id);
      });

      // Remove this community's posts from saved posts.
      const communityPostIds = new Set(communityPosts.map((post) => post._id));

      try {
        const savedIds = getSavedPosts();

        localStorage.setItem(
          "circleUpSavedPosts",
          JSON.stringify(
            savedIds.filter((id) => !communityPostIds.has(String(id))),
          ),
        );

        window.dispatchEvent(new Event("circleUpSavedPostsUpdated"));
      } catch (error) {
        console.error("Failed to clean saved posts:", error);
      }

      navigate("/explore");
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : "Unable to delete community.",
      );
    }
  };

  // --------------------------------------------------
  // Join / Leave / Request Access
  // --------------------------------------------------

  const handleCommunityMembership = async () => {
    if (!community || !user) return;

    setActionError("");

    try {
      // Leave an already joined community.
      if (joined) {
        await leaveCommunity(community._id);
        await refreshCommunity();

        setSuccessMessage("You left the community.");
        return;
      }

      // Request access to a private community.
      if (isPrivate) {
        if (existingRequest) return;

        await requestToJoinCommunity(community._id);

        setCommunity((previous) =>
          previous
            ? {
                ...previous,
                hasRequestedToJoin: true,
              }
            : previous,
        );

        setSuccessMessage("Your join request has been sent.");
        return;
      }

      // Join a public community.
      await joinCommunity(community._id);

      addActivity({
        type: "joined",
        communityId: community._id,
        communityName: community.name,
      });

      await refreshCommunity();

      setSuccessMessage("You joined the community!");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to complete this action.",
      );
    }
  };

  // --------------------------------------------------
  // Create Post
  // --------------------------------------------------

  const handleCreatePost = async (newPost: CreatePostInput) => {
    if (!community) return;
    try {
      const response = await createPost({
        ...newPost,
        communityId: community._id,
      });

      setCommunityPosts((previous) => [response.post, ...previous]);

      setCommunityComments((previous) => ({
        ...previous,
        [response.post._id]: [],
      }));

      addActivity({
        type: "post",
        postId: response.post._id,
        postTitle: response.post.title,
        communityId: community._id,
        communityName: community.name,
      });

      setShowCreatePost(false);
    } catch (error) {
      setPostActionError(
        error instanceof Error ? error.message : "Unable to create post.",
      );

      throw error;
    }
  };

  // --------------------------------------------------
  // Delete Post
  // --------------------------------------------------

  const handleDeletePost = async (postId: string) => {
    if (!community) return;

    setPostActionError("");

    try {
      await deletePost(postId);

      setCommunityPosts((previousPosts) =>
        previousPosts.filter((post) => post._id !== postId),
      );

      setCommunityComments((previousComments) => {
        const updatedComments = { ...previousComments };
        delete updatedComments[postId];
        return updatedComments;
      });

      localStorage.removeItem(`circleUpLiked-${postId}`);

      removePostActivities(postId, community._id);
    } catch (error) {
      setPostActionError(
        error instanceof Error ? error.message : "Unable to delete post.",
      );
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

  const handleUpdatePost = async (updatedPost: UpdatePostInput) => {
    try {
      const response = await updatePost(editingPostId!, {
        title: updatedPost.title,
        content: updatedPost.content,
        tag: updatedPost.tag,
        media: updatedPost.media,
        hashtags: updatedPost.hashtags,
        mentions: updatedPost.mentions,
        isSpoiler: updatedPost.isSpoiler,
        spoilerLabel: updatedPost.spoilerLabel,
        linkPreview: updatedPost.linkPreview,
      });

      setCommunityPosts((previous) =>
        previous.map((post) =>
          post._id === response.post._id ? response.post : post,
        ),
      );

      setEditingPostId(null);
    } catch (error) {
      setPostActionError(
        error instanceof Error ? error.message : "Unable to update post.",
      );

      throw error;
    }
  };

  // --------------------------------------------------
  // Add Comment
  // --------------------------------------------------

  const postToEdit = communityPosts.find((post) => post._id === editingPostId);

  // --------------------------------------------------
  // Member Role Management
  // --------------------------------------------------

  const handleMemberRoleChange = async (
    memberId: string,
    action: "promote" | "demote",
  ) => {
    if (!community || !isOwner) return;

    setUpdatingMemberId(memberId);
    setActionError("");
    setSuccessMessage("");

    try {
      if (action === "promote") {
        await promoteMember(community._id, memberId);
        setSuccessMessage("Member promoted to moderator.");
      } else {
        await demoteModerator(community._id, memberId);
        setSuccessMessage("Moderator demoted to member.");
      }

      await refreshCommunity();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update member role.",
      );
    } finally {
      setUpdatingMemberId(null);
    }
  };

  // --------------------------------------------------
  // Community Not Found
  // --------------------------------------------------

  if (isCommunityLoading) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
          <div className="flex min-h-[70vh] items-center justify-center">
          <p className="text-sm font-medium text-muted">Loading community...</p>
        </div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
       

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Users size={36} />
          </div>

          <h1 className="mt-6 text-3xl font-bold">Community Not Found</h1>

          <p className="mt-2 text-sm text-muted">
            {communityLoadError ||
              "The community you're looking for doesn't exist."}
          </p>

          {actionError && (
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500">
              {actionError}
            </div>
          )}

          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <ArrowLeft size={17} />
            Back to Explore
          </Link>
        </div>
      </div>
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
            COMMUNITY HERO
        ========================================== */}

        <section
          className="relative isolate overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-10 lg:p-12"
          style={{
            background:
              community.banner || "linear-gradient(135deg, #635bdb, #312e81)",
          }}
        >
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-4xl shadow-lg backdrop-blur">
                {community.icon}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
                  {community.category}
                </span>

                <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  {isPrivate ? (
                    <>
                      <Lock size={13} />
                      Private Community
                    </>
                  ) : (
                    <>
                      <Globe2 size={13} />
                      Public Community
                    </>
                  )}
                </span>

                {joined && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-white">
                    <ShieldCheck size={13} />
                    Member
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                {community.name}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
                {community.description}
              </p>

              {/* Community Statistics */}

              <div className="mt-7 flex flex-wrap gap-5">
                <div className="flex items-center gap-2 text-sm text-white/90">
                  <Users size={18} />
                  <span>
                    <strong>
                      {community.memberCount ?? community.members.length}
                    </strong>{" "}
                    Members
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-white/90">
                  <MessageCircle size={18} />
                  <span>
                    <strong>
                      {canViewDiscussions ? communityPosts.length : "Private"}
                    </strong>{" "}
                    Discussions
                  </span>
                </div>

                {community.createdAt && (
                  <div className="flex items-center gap-2 text-sm text-white/90">
                    <CalendarDays size={18} />
                    <span>
                      Created {formatCreatedDate(community.createdAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Membership and Owner Controls */}

            <div className="flex shrink-0 flex-col gap-3">
              {joined ? (
                <>
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
                    <ShieldCheck size={18} />
                    Joined Community
                  </div>

                  {!isOwner && (
                    <button
                      onClick={handleCommunityMembership}
                      className="w-full text-center text-xs font-medium text-white/70 transition hover:text-white"
                    >
                      Leave community
                    </button>
                  )}
                </>
              ) : existingRequest ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
                  <CheckCircle2 size={18} />
                  Request Sent
                </div>
              ) : (
                <button
                  onClick={handleCommunityMembership}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-purple-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-gray-100"
                >
                  {isPrivate ? (
                    <>
                      <Send size={18} />
                      Request to Join
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Join Community
                    </>
                  )}
                </button>
              )}

              {isOwner && (
                <button
                  onClick={() => {
                    setShowManagePanel((previous) => !previous);

                    if (!showManagePanel) {
                      openManagePanel();
                    }
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Settings size={17} />
                  Manage Community
                  <ChevronDown
                    size={16}
                    className={`transition-transform ${
                      showManagePanel ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ==========================================
            OWNER MANAGEMENT PANEL
        ========================================== */}

        {showManagePanel && isOwner && (
          <section className="mt-7 overflow-hidden rounded-3xl border border-primary/20 bg-surface shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Settings size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">Community Management</h2>

                  <p className="mt-1 text-sm text-muted">
                    Customize and manage your community.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowManagePanel(false)}
                className="flex h-9 w-9 items-center justify-center self-end rounded-lg text-muted transition hover:bg-app-bg hover:text-text sm:self-auto"
                aria-label="Close management panel"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-7 p-5 sm:p-7">
              {/* Basic Information */}

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Edit3 size={18} className="text-primary" />
                  <h3 className="font-bold">Basic Information</h3>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold">
                      Community Name
                    </label>

                    <input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      maxLength={40}
                      className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      placeholder="Enter community name"
                    />

                    <p className="mt-1 text-right text-xs text-muted">
                      {editName.length}/40
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold">
                      Description
                    </label>

                    <textarea
                      value={editDescription}
                      onChange={(event) =>
                        setEditDescription(event.target.value)
                      }
                      maxLength={300}
                      rows={3}
                      className="w-full resize-none rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      placeholder="Describe your community..."
                    />

                    <p className="mt-1 text-right text-xs text-muted">
                      {editDescription.length}/300
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Category
                    </label>

                    <select
                      value={editCategory}
                      onChange={(event) => setEditCategory(event.target.value)}
                      className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none focus:border-primary"
                    >
                      {categories
                        .filter((category) => category !== "All")
                        .map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}

                      {!categories.includes(editCategory) && (
                        <option value={editCategory}>{editCategory}</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Community Icon
                    </label>

                    <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-app-bg p-3">
                      {COMMUNITY_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setEditIcon(icon)}
                          className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl transition ${
                            editIcon === icon
                              ? "bg-primary/15 ring-2 ring-primary"
                              : "hover:bg-primary/10"
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Banner Customization */}

              <div className="border-t border-border pt-7">
                <div className="mb-4 flex items-center gap-2">
                  <Palette size={18} className="text-primary" />
                  <h3 className="font-bold">Banner Appearance</h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {BANNER_OPTIONS.map((banner, index) => (
                    <button
                      key={banner}
                      type="button"
                      onClick={() => setEditBanner(banner)}
                      style={{ background: banner }}
                      className={`relative h-20 overflow-hidden rounded-xl transition hover:scale-[1.02] ${
                        editBanner === banner
                          ? "ring-4 ring-primary ring-offset-2 ring-offset-surface"
                          : ""
                      }`}
                    >
                      {editBanner === banner && (
                        <CheckCircle2
                          size={22}
                          className="absolute right-2 top-2 text-white"
                        />
                      )}

                      <span className="absolute bottom-2 left-3 text-xs font-semibold text-white">
                        Theme {index + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Community Rules */}

              <div className="border-t border-border pt-7">
                <div className="mb-4 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-primary" />
                  <h3 className="font-bold">Community Rules</h3>
                </div>

                <div className="space-y-3">
                  {editRules.map((rule, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-border bg-app-bg p-3"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>

                      <input
                        value={rule}
                        onChange={(event) => {
                          const updated = [...editRules];
                          updated[index] = event.target.value;
                          setEditRules(updated);
                        }}
                        className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => handleRemoveRule(index)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
                        aria-label="Remove rule"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  {editRules.length === 0 && (
                    <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted">
                      No community rules added yet.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={newRule}
                    onChange={(event) => setNewRule(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddRule();
                      }
                    }}
                    maxLength={150}
                    placeholder="Write a new community rule..."
                    className="min-w-0 flex-1 rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none focus:border-primary"
                  />

                  <button
                    type="button"
                    onClick={handleAddRule}
                    disabled={!newRule.trim() || editRules.length >= 10}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/30 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={17} />
                    Add Rule
                  </button>
                </div>

                <p className="mt-2 text-xs text-muted">
                  You can add up to 10 rules.
                </p>
              </div>

              {/* Error Message */}

              {editError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  <AlertTriangle size={17} />
                  {editError}
                </div>
              )}

              {/* Save / Cancel */}

              <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setShowManagePanel(false)}
                  className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-muted transition hover:bg-app-bg"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSaveCommunity}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover"
                >
                  <Save size={17} />
                  Save Changes
                </button>
              </div>

              {/* Danger Zone */}

              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                    <Trash2 size={19} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-red-500">Delete Community</h3>

                    <p className="mt-1 text-sm leading-6 text-muted">
                      Permanently delete this community and its posts and
                      comments. This action cannot be undone.
                    </p>

                    <button
                      onClick={() => setShowDeleteConfirmation(true)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={16} />
                      Delete Community
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==========================================
            PENDING JOIN REQUESTS
        ========================================== */}

        {isOwner && isPrivate && (
          <section className="mt-7 overflow-hidden rounded-3xl border border-primary/20 bg-surface shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">Pending Join Requests</h2>

                  <p className="mt-1 text-sm text-muted">
                    Review people who want to join your private community.
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                {pendingJoinRequests.length} Pending
              </span>
            </div>

            <div className="space-y-3 p-5 sm:p-6">
              {actionError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  <AlertTriangle size={17} />
                  {actionError}
                </div>
              )}

              {isLoadingJoinRequests ? (
                <p className="rounded-xl border border-border bg-app-bg p-5 text-center text-sm text-muted">
                  Loading join requests...
                </p>
              ) : pendingJoinRequests.length > 0 ? (
                <div className="space-y-3">
                  {pendingJoinRequests.map((request) => {
                    const requester = request.user;
                    const requesterId = requester._id;
                    const isUpdating =
                      updatingJoinRequestUserId === requesterId;

                    return (
                      <div
                        key={requesterId}
                        className="flex flex-col gap-3 rounded-xl border border-border bg-app-bg/50 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {requester.avatar ? (
                              <img
                                src={requester.avatar}
                                alt={requester.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              requester.name.charAt(0).toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-text">
                              {requester.name}
                            </p>

                            <p className="text-xs text-muted">
                              {requester.username
                                ? `@${requester.username}`
                                : "Wants to join"}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handleJoinRequestDecision(requesterId, "reject")
                            }
                            className="flex-1 rounded-lg border border-red-500/30 px-4 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                          >
                            Reject
                          </button>

                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handleJoinRequestDecision(requesterId, "approve")
                            }
                            className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                          >
                            {isUpdating ? "Updating..." : "Approve"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
                  There are no pending join requests.
                </p>
              )}
            </div>
          </section>
        )}

        {/* ==========================================
            DELETE CONFIRMATION
        ========================================== */}

        {showDeleteConfirmation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
                <AlertTriangle size={27} />
              </div>

              <h2 className="mt-5 text-center text-xl font-bold">
                Delete this community?
              </h2>

              <p className="mt-3 text-center text-sm leading-6 text-muted">
                Are you sure you want to permanently delete{" "}
                <strong className="text-text">{community.name}</strong>? Its
                posts and comments will also be removed.
              </p>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  onClick={() => setShowDeleteConfirmation(false)}
                  className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted transition hover:bg-app-bg"
                >
                  Keep Community
                </button>

                <button
                  onClick={handleDeleteCommunity}
                  className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            MAIN CONTENT
        ========================================== */}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-3">
          {/* DISCUSSION FEED */}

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
                      onClick={() => {
                        setEditingPostId(null);
                        setPostActionError("");
                        setShowCreatePost((previous) => !previous);
                      }}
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
                      onClick={() => setPostActionError("")}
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
                      communityId={community._id}
                      onSubmit={handleCreatePost}
                      onClose={() => setShowCreatePost(false)}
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
                      communityId={community._id}
                      initialPost={postToEdit}
                      onSubmit={handleUpdatePost}
                      onClose={() => setEditingPostId(null)}
                    />
                  </div>
                )}

                {/* Discussion Count */}

                <div className="flex items-center justify-between border-b border-border pb-3">
                  <p className="text-sm font-semibold text-text">
                    All Discussions
                  </p>

                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    {communityPosts.length} Posts
                  </span>
                </div>

                {/* Loading State */}

                {isLoadingPosts ? (
                  <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
                    <p className="text-sm font-medium text-muted">
                      Loading discussions...
                    </p>
                  </div>
                ) : !joined ? (
                  <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Users size={28} />
                    </div>

                    <h3 className="mt-5 text-xl font-bold">
                      Join to View Discussions
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                      Join this community to view its discussions and
                      participate in conversations.
                    </p>

                    <button
                      onClick={handleCommunityMembership}
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                    >
                      <Plus size={17} />
                      Join Community
                    </button>
                  </div>
                ) : communityPosts.length > 0 ? (
                  <div className="space-y-6">
                    {communityPosts.map((post) => {
                      const isPostAuthor = post.author._id === user?.id;

                      const canDeletePost =
                        isOwner || isModerator || isPostAuthor;

                      return (
                        <PostCard
                          key={post._id}
                          post={post}
                          onDelete={
                            canDeletePost ? handleDeletePost : undefined
                          }
                          onEdit={isPostAuthor ? handleEditPost : undefined}
                          comments={communityComments[post._id] ?? []}
                          onAddComment={(postId, content, parentComment) =>
                            handleAddComment(postId, content, parentComment)
                          }
                          onEditComment={(commentId, content) => {
                            const postId = Object.keys(communityComments).find(
                              (id) =>
                                communityComments[id].some(
                                  (comment) => comment._id === commentId,
                                ),
                            );

                            if (postId) {
                              handleEditComment(commentId, content, postId);
                            }
                          }}
                          onDeleteComment={(commentId) => {
                            const postId = Object.keys(communityComments).find(
                              (id) =>
                                communityComments[id].some(
                                  (comment) => comment._id === commentId,
                                ),
                            );

                            if (postId) {
                              handleDeleteComment(commentId, postId);
                            }
                          }}
                          onToggleCommentLike={(commentId, isLiked) => {
                            const postId = Object.keys(communityComments).find(
                              (id) =>
                                communityComments[id].some(
                                  (comment) => comment._id === commentId,
                                ),
                            );

                            if (postId) {
                              handleToggleCommentLike(
                                commentId,
                                postId,
                                isLiked,
                              );
                            }
                          }}
                        />
                      );
                    })}
                  </div>
                ) : (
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
                        onClick={() => setShowCreatePost(true)}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                      >
                        <Plus size={17} />
                        Start a Discussion
                      </button>
                    )}
                  </div>
                )}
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
                    onClick={handleCommunityMembership}
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-hover"
                  >
                    <Send size={17} />
                    Request to Join
                  </button>
                )}
              </div>
            )}
          </section>

          {/* ==========================================
              COMMUNITY SIDEBAR
          ========================================== */}

          <aside className="space-y-6">
            {/* About Community */}

            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users size={19} />
                </div>

                <h3 className="text-lg font-bold">About Community</h3>
              </div>

              <p className="mt-4 text-sm leading-7 text-muted">
                {community.description}
              </p>

              <div className="mt-5 space-y-4 border-t border-border pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Members</span>

                  <span className="font-semibold text-text">
                    {community.memberCount ?? community.members.length}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Discussions</span>

                  <span className="font-semibold text-text">
                    {canViewDiscussions ? communityPosts.length : "Private"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Category</span>

                  <span className="font-semibold text-text">
                    {community.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Privacy</span>

                  <span className="font-semibold text-text">
                    {isPrivate ? "Private" : "Public"}
                  </span>
                </div>

                {community.createdAt && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Created</span>

                    <span className="font-semibold text-text">
                      {formatCreatedDate(community.createdAt)}
                    </span>
                  </div>
                )}

                {community.owner?.name && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Created by</span>

                    <span className="font-semibold text-text">
                      {community.owner.name}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Community Rules */}

            {community.rules && community.rules.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck size={19} />
                  </div>

                  <h3 className="text-lg font-bold">Community Rules</h3>
                </div>

                <ol className="mt-5 space-y-4">
                  {community.rules.map((rule, index) => (
                    <li
                      key={index}
                      className="flex gap-3 text-sm leading-relaxed text-muted"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>

                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Community Members */}

            {canViewDiscussions ? (
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Users size={20} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-text">Members</h3>

                    <p className="text-sm text-muted">
                      {community.members.length} community members
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {community.members.map((member) => {
                    const memberUser = member.user;
                    const memberId = memberUser._id;

                    const isCurrentUser = memberId === user?.id;
                    const isMemberOwner = member.role === "owner";
                    const isMemberModerator = member.role === "moderator";
                    const isUpdating = updatingMemberId === memberId;

                    return (
                      <div
                        key={memberId}
                        className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-app-bg/40 p-3 transition-colors hover:bg-app-bg/70 sm:p-4"
                      >
                        {/* Avatar */}

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/10 bg-primary/10 text-sm font-bold text-primary">
                          {memberUser.avatar ? (
                            <img
                              src={memberUser.avatar}
                              alt={memberUser.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            memberUser.name.charAt(0).toUpperCase()
                          )}
                        </div>

                        {/* Member Details */}

                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-semibold text-text">
                            {memberUser.name}

                            {isCurrentUser && (
                              <span className="ml-1 font-normal text-muted">
                                (You)
                              </span>
                            )}
                          </p>

                          <span
                            className={`mt-1 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              isMemberOwner
                                ? "bg-amber-500/10 text-amber-600"
                                : isMemberModerator
                                  ? "bg-primary/10 text-primary"
                                  : "bg-gray-500/10 text-muted"
                            }`}
                          >
                            {isMemberOwner
                              ? "Owner"
                              : isMemberModerator
                                ? "Moderator"
                                : "Member"}
                          </span>
                        </div>

                        {/* Role Management */}

                        {isOwner && !isMemberOwner && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handleMemberRoleChange(
                                memberId,
                                isMemberModerator ? "demote" : "promote",
                              )
                            }
                            className="ml-auto shrink-0 whitespace-nowrap rounded-lg border border-primary/20 bg-surface px-3 py-2 text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isUpdating
                              ? "Updating..."
                              : isMemberModerator
                                ? "Demote"
                                : "Make Moderator"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Lock size={22} />
                </div>

                <h3 className="mt-4 font-bold">Members Only</h3>

                <p className="mt-2 text-sm leading-6 text-muted">
                  The member list is visible only to approved community members.
                </p>
              </div>
            )}
          </aside>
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
