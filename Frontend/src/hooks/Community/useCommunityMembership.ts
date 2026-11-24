import { useCallback, useState } from "react";

import { useCommunities } from "../../context/CommunityContext";
import { useAuth } from "../../context/AuthContext";

import { requestToJoinCommunity } from "../../services/communityService";
import { addActivity } from "../../utils/activity";

import type { Community } from "../../types/community";

interface UseCommunityMembershipProps {
  community: Community | undefined;
  joined: boolean;
  isPrivate: boolean | undefined;
  existingRequest: boolean;
  refreshCommunity: () => Promise<void>;
  onCommunityUpdated: (updater: (previous: Community | undefined) => Community | undefined) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function useCommunityMembership({
  community,
  joined,
  isPrivate,
  existingRequest,
  refreshCommunity,
  onCommunityUpdated,
  onSuccess,
  onError,
}: UseCommunityMembershipProps) {
  const { user } = useAuth();

  const { joinCommunity, leaveCommunity } = useCommunities();

  const [isProcessingMembership, setIsProcessingMembership] = useState(false);

  const handleCommunityMembership = useCallback(async () => {
    if (!community || !user || isProcessingMembership) return;

    onError("");

    setIsProcessingMembership(true);

    try {
      // Leave an already joined community.
      if (joined) {
        await leaveCommunity(community._id);
        await refreshCommunity();

        onSuccess("You left the community.");
        return;
      }

      // Request access to a private community.
      if (isPrivate) {
        if (existingRequest) return;

        await requestToJoinCommunity(community._id);

        onCommunityUpdated((previous) =>
          previous
            ? {
                ...previous,
                hasRequestedToJoin: true,
              }
            : previous,
        );

        onSuccess("Your join request has been sent.");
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

      onSuccess("You joined the community!");
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Unable to complete this action.",
      );
    } finally {
      setIsProcessingMembership(false);
    }
  }, [
    community,
    user,
    isProcessingMembership,
    joined,
    isPrivate,
    existingRequest,
    joinCommunity,
    leaveCommunity,
    refreshCommunity,
    onCommunityUpdated,
    onSuccess,
    onError,
  ]);

  return {
    handleCommunityMembership,
    isProcessingMembership,
  };
}