import type { Post } from '../data/posts'
import { communities } from '../data/communities'

import {
  getActivities,
  getSavedPosts,
} from './activity'

export interface InterestProfile {
  categories: Record<string, number>
  tags: Record<string, number>
}

export interface RankedPost {
  post: Post
  score: number
}

const JOIN_WEIGHT = 10
const LIKE_WEIGHT = 5
const COMMENT_WEIGHT = 7
const SAVE_WEIGHT = 8

// Find community information
function getCommunity(communityId: number) {
  return communities.find(
    (community) => community.id === communityId,
  )
}

// Calculate interaction recency
function getRecencyMultiplier(date: string): number {
  const ageInDays =
    (Date.now() - new Date(date).getTime()) /
    (1000 * 60 * 60 * 24)

  if (!Number.isFinite(ageInDays) || ageInDays < 0) {
    return 1
  }

  return Math.max(0.25, Math.exp(-ageInDays / 30))
}

// Estimate post age from existing time strings
function getPostAgeInHours(time: string): number {
  const value = time.toLowerCase().trim()

  if (value.includes('just now')) return 0

  const match = value.match(
    /(\d+)\s*(minute|min|hour|hr|day|week|month)/,
  )

  if (!match) return 72

  const amount = Number(match[1])
  const unit = match[2]

  if (unit.startsWith('minute') || unit.startsWith('min')) {
    return amount / 60
  }

  if (unit.startsWith('hour') || unit.startsWith('hr')) {
    return amount
  }

  if (unit.startsWith('day')) {
    return amount * 24
  }

  if (unit.startsWith('week')) {
    return amount * 168
  }

  return amount * 720
}

// Freshness score
function getFreshnessScore(post: Post): number {
  const age = getPostAgeInHours(post.time)

  return 12 * Math.exp(-age / 72)
}

// Build user interest profile
export function getUserInterests(
  allPosts: Post[],
): InterestProfile {
  const profile: InterestProfile = {
    categories: {},
    tags: {},
  }

  const activities = getActivities()
  const savedPostIds = getSavedPosts()

  const addInterest = (
    post: Post | undefined,
    weight: number,
  ) => {
    if (!post) return

    const community = getCommunity(post.communityId)

    if (!community) return

    profile.categories[community.category] =
      (profile.categories[community.category] || 0) + weight

    profile.tags[post.tag] =
      (profile.tags[post.tag] || 0) + weight
  }

  // Community joining activity
  activities
    .filter((activity) => activity.type === 'joined')
    .forEach((activity) => {
      const community = getCommunity(
        activity.communityId ?? -1,
      )

      if (!community) return

      const weight =
        JOIN_WEIGHT *
        getRecencyMultiplier(activity.createdAt)

      profile.categories[community.category] =
        (profile.categories[community.category] || 0) +
        weight
    })

  // Likes and comments
  activities.forEach((activity) => {
    if (
      activity.type !== 'like' &&
      activity.type !== 'comment'
    ) {
      return
    }

    const post = allPosts.find(
      (item) => item.id === activity.postId,
    )

    const baseWeight =
      activity.type === 'like'
        ? LIKE_WEIGHT
        : COMMENT_WEIGHT

    addInterest(
      post,
      baseWeight * getRecencyMultiplier(activity.createdAt),
    )
  })

  // Saved posts
  savedPostIds.forEach((postId) => {
    const post = allPosts.find(
      (item) => item.id === postId,
    )

    addInterest(post, SAVE_WEIGHT)
  })

  return profile
}

// Check previous user interactions
function getInteractedPostIds(): Set<number> {
  const activities = getActivities()

  const interacted = new Set<number>()

  activities.forEach((activity) => {
    if (
      activity.postId !== undefined &&
      (
        activity.type === 'like' ||
        activity.type === 'comment'
      )
    ) {
      interacted.add(activity.postId)
    }
  })

  getSavedPosts().forEach((postId) => {
    interacted.add(postId)
  })

  return interacted
}

// Calculate post relevance
export function calculatePostScore(
  post: Post,
  interests: InterestProfile,
  joinedCommunityIds: number[],
): number {
  const community = getCommunity(post.communityId)

  if (!community) return 0

  let score = 0

  // Category interest
  score += Math.min(
    interests.categories[community.category] || 0,
    40,
  )

  // Tag interest
  score += Math.min(
    interests.tags[post.tag] || 0,
    30,
  )

  // Joined community boost
  if (joinedCommunityIds.includes(post.communityId)) {
    score += 15
  }

  // Popularity
  const popularity =
    Math.log1p(Math.max(0, post.likes)) +
    Math.log1p(Math.max(0, post.comments))

  score += popularity * 2

  // Freshness
  score += getFreshnessScore(post)

  return score
}

// Rank posts and introduce interaction awareness
export function rankPosts(
  allPosts: Post[],
  joinedCommunityIds: number[],
): RankedPost[] {
  const interests = getUserInterests(allPosts)
  const interactedPosts = getInteractedPostIds()

  return allPosts
    .map((post) => {
      let score = calculatePostScore(
        post,
        interests,
        joinedCommunityIds,
      )

      // Previously interacted posts receive a small penalty.
      // They remain accessible in the feed.
      if (interactedPosts.has(post.id)) {
        score *= 0.75
      }

      return {
        post,
        score,
      }
    })
    .sort((a, b) => b.score - a.score)
}

// Reorder posts to improve category diversity
export function diversifyFeed(
  rankedPosts: RankedPost[],
  maxConsecutive = 2,
): RankedPost[] {
  const remaining = [...rankedPosts]
  const result: RankedPost[] = []

  let lastCategory = ''
  let consecutiveCount = 0

  while (remaining.length > 0) {
    let selectedIndex = remaining.findIndex((item) => {
      const community = getCommunity(
        item.post.communityId,
      )

      const category = community?.category || 'Other'

      return !(
        category === lastCategory &&
        consecutiveCount >= maxConsecutive
      )
    })

    // If no alternative category exists, use the best remaining post.
    if (selectedIndex === -1) {
      selectedIndex = 0
    }

    const selected = remaining.splice(selectedIndex, 1)[0]

    const community = getCommunity(
      selected.post.communityId,
    )

    const category = community?.category || 'Other'

    if (category === lastCategory) {
      consecutiveCount++
    } else {
      lastCategory = category
      consecutiveCount = 1
    }

    result.push(selected)
  }

  return result
}