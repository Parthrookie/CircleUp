import { useEffect, useState } from "react";
import { Users, AlertTriangle } from "lucide-react";

import type { CommunityJoinRequest } from "../../../types/community";

import {
  getJoinRequests,
  approveJoinRequest,
  rejectJoinRequest,
} from "../../../services/communityService";

interface JoinRequestsSectionProps {
  communityId: string;
  onRequestsUpdated: (
    action: "approve" | "reject",
  ) => Promise<void>;
  onError: (message: string) => void;
}

function JoinRequestsSection({
  communityId,
  onRequestsUpdated,
  onError,
}: JoinRequestsSectionProps) {
  const [pendingJoinRequests, setPendingJoinRequests] = useState<
    CommunityJoinRequest[]
  >([]);

  const [isLoadingJoinRequests, setIsLoadingJoinRequests] = useState(true);

  const [updatingJoinRequestUserId, setUpdatingJoinRequestUserId] =
    useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadJoinRequests = async () => {
      setIsLoadingJoinRequests(true);

      try {
        const response = await getJoinRequests(communityId);

        if (isMounted) {
          setPendingJoinRequests(response.joinRequests ?? []);
        }
      } catch (error) {
        if (isMounted) {
          onError(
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
  }, [communityId, onError]);

  const handleDecision = async (
    requestedUserId: string,
    action: "approve" | "reject",
  ) => {
    setUpdatingJoinRequestUserId(requestedUserId);

    try {
      if (action === "approve") {
        await approveJoinRequest(communityId, requestedUserId);
      } else {
        await rejectJoinRequest(communityId, requestedUserId);
      }

      const response = await getJoinRequests(communityId);

      setPendingJoinRequests(response.joinRequests ?? []);

      await onRequestsUpdated(action);
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Unable to update the join request.",
      );
    } finally {
      setUpdatingJoinRequestUserId(null);
    }
  };

  return (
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
                        handleDecision(requesterId, "reject")
                      }
                      className="flex-1 rounded-lg border border-red-500/30 px-4 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                    >
                      Reject
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() =>
                        handleDecision(requesterId, "approve")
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
  );
}

export default JoinRequestsSection;