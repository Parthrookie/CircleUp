import type { Community } from "../../../types/community";

import CommunityAbout from "./CommunityAbout";
import CommunityRules from "./CommunityRules";
import CommunityMembers from "./CommunityMembers";

interface CommunitySidebarProps {
  community: Community;
  canViewDiscussions: boolean;
  discussionCount: number;
  isPrivate: boolean;
  currentUserId?: string;
  isOwner: boolean;
  onRoleUpdated: (action: "promote" | "demote") => Promise<void>;
  onError: (message: string) => void;
}

function CommunitySidebar({
  community,
  canViewDiscussions,
  discussionCount,
  isPrivate,
  currentUserId,
  isOwner,
  onRoleUpdated,
  onError,
}: CommunitySidebarProps) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:scrollbar-none">
      <CommunityAbout
        community={community}
        canViewDiscussions={canViewDiscussions}
        discussionCount={discussionCount}
        isPrivate={isPrivate}
      />

      <CommunityRules rules={community.rules} />

      <CommunityMembers
        community={community}
        canViewDiscussions={canViewDiscussions}
        currentUserId={currentUserId}
        isOwner={isOwner}
        onRoleUpdated={onRoleUpdated}
        onError={onError}
      />
    </aside>
  );
}

export default CommunitySidebar;