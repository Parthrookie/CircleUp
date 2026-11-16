export type CommunityPrivacy = 'public' | 'private'

export type CommunityMemberRole = 'owner' | 'moderator' | 'member'

export interface CommunityUser {
  _id: string
  name: string
  username?: string
  avatar?: string
}

export interface CommunityMember {
  user: CommunityUser
  role: CommunityMemberRole
  joinedAt: string
}

export interface CommunityJoinRequest {
  user: CommunityUser
  requestedAt: string
}

export interface Community {
  // MongoDB Information
  _id: string
  name: string
  slug: string

  // Basic Information
  category: string
  description: string
  icon: string
  color: string

  // Appearance
  banner?: string

  // Community Rules
  rules: string[]

  // Ownership
  owner: CommunityUser 

  // Privacy
  privacy: CommunityPrivacy

  // Membership
  members: CommunityMember[]
  joinRequests: CommunityJoinRequest[]

  // Community Posts
  pinnedPosts: string[]

  // Timestamps
  createdAt: string
  updatedAt: string

  // Derived Frontend Properties
  memberCount?: number
  isJoined?: boolean
  isOwner?: boolean
  currentUserRole?: CommunityMemberRole | null
  
  
  hasRequestedToJoin?: boolean;
}