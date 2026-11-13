export type ActivityType = "joined" | "post" | "like" | "comment";

export interface Activity {
  id: string;
  type: ActivityType;
  createdAt: string;
  communityId?: string | number
  communityName?: string;
  postId?: number;
  postTitle?: string;
}

const ACTIVITY_KEY = "circleUpActivity";
const SAVED_POSTS_KEY = "circleUpSavedPosts";

// Safely read activity
export function getActivities(): Activity[] {
  try {
    return JSON.parse(
      localStorage.getItem(ACTIVITY_KEY) || "[]",
    ) as Activity[];
  } catch {
    return [];
  }
}

// Save activity
function saveActivities(activities: Activity[]) {
  localStorage.setItem(
    ACTIVITY_KEY,
    JSON.stringify(activities),
  );

  window.dispatchEvent(new Event("circleUpActivityUpdated"));
}

// Add activity
export function addActivity(
  activity: Omit<Activity, "id" | "createdAt">,
) {
  const activities = getActivities();

  // Prevent duplicate joins and duplicate active likes.
  // Every new comment and post should be recorded separately.
  const duplicate =
    activity.type === "joined" || activity.type === "like"
      ? activities.some(
          (item) =>
            item.type === activity.type &&
            item.postId === activity.postId &&
            item.communityId === activity.communityId,
        )
      : false;

  if (duplicate) return;

  const newActivity: Activity = {
    ...activity,
    id: `${Date.now()}-${Math.random()}`,
    createdAt: new Date().toISOString(),
  };

  saveActivities([newActivity, ...activities]);
}

// Remove a like activity when the post is unliked
export function removeLikeActivity(postId: number) {
  const activities = getActivities().filter(
    (activity) =>
      !(activity.type === "like" && activity.postId === postId),
  );

  saveActivities(activities);
}

// Remove all activities related to a deleted post
export function removePostActivities(
  postId: number,
  communityId: string | number,
) {
  const activities = getActivities().filter(
    (activity) =>
      !(
        activity.postId === postId &&
        activity.communityId === communityId &&
        ["post", "like", "comment"].includes(activity.type)
      ),
  );

  saveActivities(activities);
}

// Read saved post IDs
export function getSavedPosts(): number[] {
  try {
    return JSON.parse(
      localStorage.getItem(SAVED_POSTS_KEY) || "[]",
    ) as number[];
  } catch {
    return [];
  }
}

// Save or unsave a post
export function toggleSavedPost(postId: number): number[] {
  const savedPosts = getSavedPosts();

  const updatedPosts = savedPosts.includes(postId)
    ? savedPosts.filter((id) => id !== postId)
    : [...savedPosts, postId];

  localStorage.setItem(
    SAVED_POSTS_KEY,
    JSON.stringify(updatedPosts),
  );

  window.dispatchEvent(new Event("circleUpSavedPostsUpdated"));

  return updatedPosts;
}