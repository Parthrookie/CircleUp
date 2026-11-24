// =====================================
// COMMUNITY ACCESS HELPERS
// =====================================
//
// Access policy:
//   - READ  (view posts, post details, comments):
//       public community  -> any signed-in user
//       private community -> members and the owner only
//   - WRITE (create posts, comment, like, vote):
//       members only (enforced separately in each controller)

export const isCommunityMember = (community, userId) =>
  community.members.some(
    (member) => String(member.user) === String(userId),
  );

export const isCommunityOwner = (community, userId) =>
  String(community.owner) === String(userId);

export const canReadCommunity = (community, userId) =>
  community.privacy === "public" ||
  isCommunityOwner(community, userId) ||
  isCommunityMember(community, userId);
