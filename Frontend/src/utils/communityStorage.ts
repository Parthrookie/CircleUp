import type { Community } from "../types/community";
import { communities } from "../data/communities";

// Storage key
const STORAGE_KEY = "circleUpUserCommunities";

// Community creation input
export interface CreateCommunityInput {
  name: string;
  category: string;
  description: string;
  icon: string;
  banner: string;
  privacy: "public" | "private";
  rules: string[];
  ownerId: string;
  ownerName: string;
}

// Read user-created communities
export function getUserCreatedCommunities(): Community[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Community =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Community).id === "number" &&
        typeof (item as Community).name === "string",
    );
  } catch (error) {
    console.error("Failed to retrieve communities:", error);
    return [];
  }
}

// Save user-created communities
export function saveUserCreatedCommunities(
  userCommunities: Community[],
): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(userCommunities),
    );

    return true;
  } catch (error) {
    console.error("Failed to save communities:", error);
    return false;
  }
}

// Generate a unique numeric community ID
function generateCommunityId(): number {
  const existingIds = new Set([
    ...communities.map((community) => community.id),
    ...getUserCreatedCommunities().map((community) => community.id),
  ]);

  let id = Date.now();

  while (existingIds.has(id)) {
    id++;
  }

  return id;
}

// Create a new community
export function createCommunity(
  input: CreateCommunityInput,
): Community {
  const now = new Date().toISOString();

  const newCommunity: Community = {
    id: generateCommunityId(),

    name: input.name.trim(),
    category: input.category,
    description: input.description.trim(),

    // Initially, the creator is the only member.
    members: "1",
    memberIds: [input.ownerId],

    membersList: [
      {
        userId: input.ownerId,
        name: input.ownerName,
        role: "owner",
        joinedAt: now,
      },
    ],

    icon: input.icon,
    color: "bg-violet-500/10",
    banner: input.banner,

    rules: input.rules,

    ownerId: input.ownerId,
    ownerName: input.ownerName,

    moderators: [],

    privacy: input.privacy,

    joinRequests: [],
    pinnedPostIds: [],

    createdBy: input.ownerId,
    isUserCreated: true,

    createdAt: now,
    updatedAt: now,
  };

  const existingCommunities = getUserCreatedCommunities();

  const updatedCommunities = [
    ...existingCommunities,
    newCommunity,
  ];

  const saved = saveUserCreatedCommunities(updatedCommunities);

  if (!saved) {
    throw new Error(
      "Unable to save community. Please check your browser storage.",
    );
  }

  return newCommunity;
}

// Retrieve all communities
export function getAllCommunities(): Community[] {
  return [
    ...communities,
    ...getUserCreatedCommunities(),
  ];
}

// Find a community using its ID
export function getCommunityById(
  communityId: number,
): Community | undefined {
  return getAllCommunities().find(
    (community) => community.id === communityId,
  );
}

// Update a user-created community
export function updateCommunity(
  communityId: number,
  updates: Partial<Community>,
): Community | null {
  const userCommunities = getUserCreatedCommunities();

  const index = userCommunities.findIndex(
    (community) => community.id === communityId,
  );

  if (index === -1) return null;

  const updatedCommunity: Community = {
    ...userCommunities[index],
    ...updates,

    // Prevent accidental changes to the community ID.
    _id: userCommunities[index]._id,

    // Update modification time.
    updatedAt: new Date().toISOString(),
  };

  userCommunities[index] = updatedCommunity;

  const saved = saveUserCreatedCommunities(userCommunities);

  if (!saved) {
    throw new Error("Unable to update community.");
  }

  return updatedCommunity;
}

// Delete a user-created community
export function deleteCommunity(
  communityId: number,
): boolean {
  const userCommunities = getUserCreatedCommunities();

  const updatedCommunities = userCommunities.filter(
    (community) => community.id !== communityId,
  );

  if (updatedCommunities.length === userCommunities.length) {
    return false;
  }

  return saveUserCreatedCommunities(updatedCommunities);
}