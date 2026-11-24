import { Users } from "lucide-react";
import type { Community } from "../../../types/community";

interface CommunityAboutProps {
  community: Community;
  canViewDiscussions: boolean;
  discussionCount: number;
  isPrivate: boolean;
}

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

function CommunityAbout({
  community,
  canViewDiscussions,
  discussionCount,
  isPrivate,
}: CommunityAboutProps) {
  return (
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
            {canViewDiscussions ? discussionCount : "Private"}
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
  );
}

export default CommunityAbout;