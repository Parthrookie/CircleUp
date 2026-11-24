import { useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { useNavigate } from "react-router-dom";

import type { Community } from "../../../types/community";

import {
  updateCommunity,
  deleteCommunity,
} from "../../../services/communityService";

import {
  removePostActivities,
  getSavedPosts,
} from "../../../utils/activity";

import CommunityHero from "../CommunityHero";
import CommunityManagementPanel from "./CommunityManagementPanel";
import DeleteCommunityModal from "./DeleteCommunityModal";

// --------------------------------------------------
// Banner Options
// --------------------------------------------------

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
// Props
// --------------------------------------------------

interface CommunityManagementProps {
  community: Community;

  onCommunityUpdated: Dispatch<SetStateAction<Community | undefined>>;

  communityPostIds: string[];

  isPrivate: boolean;
  joined: boolean;
  isOwner: boolean;
  canViewDiscussions: boolean;
  discussionCount: number;

  membershipControl: ReactNode;

  onSuccess: (message: string) => void;
}

// --------------------------------------------------
// Community Management
// --------------------------------------------------

function CommunityManagement({
  community,
  onCommunityUpdated,
  communityPostIds,
  isPrivate,
  joined,
  isOwner,
  canViewDiscussions,
  discussionCount,
  membershipControl,
  onSuccess,
}: CommunityManagementProps) {
  const navigate = useNavigate();

  // --------------------------------------------------
  // Management State
  // --------------------------------------------------

  const [showManagePanel, setShowManagePanel] = useState(false);

  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState(false);

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editIcon, setEditIcon] = useState("");
  const [editBanner, setEditBanner] = useState("");
  const [editRules, setEditRules] = useState<string[]>([]);
  const [newRule, setNewRule] = useState("");

  const [editError, setEditError] = useState("");

  // --------------------------------------------------
  // Initialize Edit Form
  // --------------------------------------------------

  const openManagePanel = () => {
    if (!isOwner) return;

    setEditName(community.name);
    setEditDescription(community.description);
    setEditCategory(community.category);
    setEditIcon(community.icon);
    setEditBanner(community.banner ?? BANNER_OPTIONS[0]);
    setEditRules([...(community.rules ?? [])]);

    setEditError("");

    setShowManagePanel(true);
  };

  // --------------------------------------------------
  // Toggle Management Panel
  // --------------------------------------------------

  const handleManageClick = () => {
    if (showManagePanel) {
      setShowManagePanel(false);
    } else {
      openManagePanel();
    }
  };

  // --------------------------------------------------
  // Save Community Details
  // --------------------------------------------------

  const handleSaveCommunity = async () => {
    if (!isOwner) return;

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

      onCommunityUpdated(response.community);

      setShowManagePanel(false);
      setEditError("");

      onSuccess("Community details updated successfully!");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : "Unable to update community.",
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
    if (!isOwner) return;

    try {
      await deleteCommunity(community._id);

      localStorage.removeItem(`circleUpPosts-${community._id}`);
      localStorage.removeItem(`circleUpComments-${community._id}`);

      // Remove this community's post activities.

      communityPostIds.forEach((postId) => {
        removePostActivities(postId, community._id);
      });

      // Remove this community's posts from saved posts.

      const communityPostIdSet = new Set(communityPostIds);

      try {
        const savedIds = getSavedPosts();

        localStorage.setItem(
          "circleUpSavedPosts",
          JSON.stringify(
            savedIds.filter(
              (id) => !communityPostIdSet.has(String(id)),
            ),
          ),
        );

        window.dispatchEvent(
          new Event("circleUpSavedPostsUpdated"),
        );
      } catch (error) {
        console.error("Failed to clean saved posts:", error);
      }

      navigate("/explore");
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : "Unable to delete community.",
      );
    }
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <>
      {/* Community Hero */}

      <CommunityHero
        community={community}
        isPrivate={isPrivate}
        joined={joined}
        isOwner={isOwner}
        canViewDiscussions={canViewDiscussions}
        discussionCount={discussionCount}
        showManagePanel={showManagePanel}
        onManageClick={handleManageClick}
        membershipControl={membershipControl}
      />

      {/* Owner Management Panel */}

      {showManagePanel && isOwner && (
        <CommunityManagementPanel
          editName={editName}
          setEditName={setEditName}
          editDescription={editDescription}
          setEditDescription={setEditDescription}
          editCategory={editCategory}
          setEditCategory={setEditCategory}
          editIcon={editIcon}
          setEditIcon={setEditIcon}
          editBanner={editBanner}
          setEditBanner={setEditBanner}
          editRules={editRules}
          setEditRules={setEditRules}
          newRule={newRule}
          setNewRule={setNewRule}
          editError={editError}
          onClose={() => setShowManagePanel(false)}
          onAddRule={handleAddRule}
          onRemoveRule={handleRemoveRule}
          onSave={handleSaveCommunity}
          onDeleteClick={() => setShowDeleteConfirmation(true)}
        />
      )}

      {/* Delete Confirmation */}

      {showDeleteConfirmation && (
        <DeleteCommunityModal
          communityName={community.name}
          onCancel={() => setShowDeleteConfirmation(false)}
          onConfirm={handleDeleteCommunity}
        />
      )}
    </>
  );
}

export default CommunityManagement;