import { useState } from "react";
import { Lock, Users } from "lucide-react";
import type { Community } from "../../../types/community";
import {
  promoteMember,
  demoteModerator,
} from "../../../services/communityService";

interface CommunityMembersProps {
  community: Community;
  canViewDiscussions: boolean;
  currentUserId?: string;
  isOwner: boolean;
  onRoleUpdated: (action: "promote" | "demote") => Promise<void>;
  onError: (message: string) => void;
}

function CommunityMembers({
  community,
  canViewDiscussions,
  currentUserId,
  isOwner,
  onRoleUpdated,
  onError,
}: CommunityMembersProps) {
  const [updatingMemberId, setUpdatingMemberId] = useState<string | null>(
    null,
  );

  const handleMemberRoleChange = async (
    memberId: string,
    action: "promote" | "demote",
  ) => {
    if (!isOwner) return;

    setUpdatingMemberId(memberId);

    try {
      if (action === "promote") {
        await promoteMember(community._id, memberId);
      } else {
        await demoteModerator(community._id, memberId);
      }

      await onRoleUpdated(action);
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Unable to update member role.",
      );
    } finally {
      setUpdatingMemberId(null);
    }
  };

  if (!canViewDiscussions) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Lock size={22} />
        </div>

        <h3 className="mt-4 font-bold">Members Only</h3>

        <p className="mt-2 text-sm leading-6 text-muted">
          The member list is visible only to approved community members.
        </p>
      </div>
    );
  }

  return (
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

          const isCurrentUser = memberId === currentUserId;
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
  );
}

export default CommunityMembers;