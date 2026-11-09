export type CommunityPrivacy = "public" | "private";

export type CommunityMemberRole = "owner" | "moderator" | "member";

export interface CommunityMember {
  userId: string;
  name: string;
  role: CommunityMemberRole;
  joinedAt: string;
}

export interface CommunityJoinRequest {
  userId: string;
  name: string;
  requestedAt: string;
}

export interface Community {
  // Basic Information
  id: number;
  name: string;
  category: string;
  description: string;
  members: string;
  icon: string;
  color: string;

  // Appearance
  banner?: string;

  // Community Rules
  rules?: string[];

  // Ownership and Management
  ownerId?: string;
  ownerName?: string;
  moderators?: string[];

  // Privacy
  privacy?: CommunityPrivacy;

  // Membership
  memberIds?: string[];
  membersList?: CommunityMember[];
  joinRequests?: CommunityJoinRequest[];

  // Community Posts
  pinnedPostIds?: number[];

  // Creation Information
  createdBy?: string;
  isUserCreated?: boolean;
  createdAt?: string;
  updatedAt?: string;
}