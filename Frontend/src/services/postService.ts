
import { apiRequest } from './api'
import { uploadPostMedia } from './cloudinaryService'

import type {
  ApiPost,
  PostType,
  PostPoll,
  PostLinkPreview,
} from '../types/post'

interface PostResponse {
  success: boolean
  message?: string
  post: ApiPost
}

export interface PostsResponse {
  success: boolean
  count: number
  total: number
  page: number
  totalPages: number
  posts: ApiPost[]
}

export type FeedTab = 'for-you' | 'following' | 'trending' | 'discover'

interface MessageResponse {
  success: boolean
  message: string
}

interface LikeResponse {
  success: boolean
  message: string
  likeCount: number
  isLiked: boolean
}

export interface BookmarkResponse {
  success: boolean
  message: string
  isBookmarked: boolean
}

export interface SavedPostsResponse extends PostsResponse {}

export interface CreatePostInput {
  communityId: string
  type?: PostType
  title: string
  content: string
  tag?: string
  media?: File[]
  poll?: {
    question: string
    options: { text: string }[]
    allowMultipleVotes: boolean
    expiresAt?: string | null
  }
  hashtags?: string[]
  mentions?: string[]
  isSpoiler?: boolean
  spoilerLabel?: string
  linkPreview?: PostLinkPreview
}

export type UpdatePostInput = Partial<
  Pick<
    CreatePostInput,
    | 'title'
    | 'content'
    | 'tag'
    | 'media'
    | 'hashtags'
    | 'mentions'
    | 'isSpoiler'
    | 'spoilerLabel'
    | 'linkPreview'
  >
>

interface PollActionResponse {
  success: boolean
  message: string
  poll?: PostPoll
  post?: ApiPost
}

// =====================================
// CREATE POST
// =====================================

export async function createPost(
  input: CreatePostInput,
): Promise<PostResponse> {
  const { media = [], ...postData } = input

  const uploadedMedia = await Promise.all(
    media.map((file) => uploadPostMedia(file)),
  )

  const body = JSON.stringify({
    ...postData,
    media: uploadedMedia,
  })

  return apiRequest<PostResponse>('/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body,
  })
}

// =====================================
// GET COMMUNITY POSTS
// =====================================

export async function getCommunityPosts(
  communityId: string,
  page = 1,
  limit = 10,
): Promise<PostsResponse> {
  return apiRequest<PostsResponse>(
    `/posts/community/${communityId}?page=${page}&limit=${limit}`,
  )
}

// =====================================
// GET GLOBAL FEED
// =====================================

export async function getFeedPosts(
  page = 1,
  limit = 5,
  tab: FeedTab = 'for-you',
  seed?: string,
): Promise<PostsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    tab,
  })

  if (tab === 'for-you' && seed) {
    params.set('seed', seed)
  }

  return apiRequest<PostsResponse>(
    `/posts/feed?${params.toString()}`,
  )
}

// =====================================
// GET USER POSTS
// =====================================

export async function getUserPosts(
  page = 1,
  limit = 50,
): Promise<PostsResponse> {
  return apiRequest<PostsResponse>(
    `/posts/user?page=${page}&limit=${limit}`,
  )
}

// =====================================
// GET SINGLE POST
// =====================================

export async function getPostById(
  postId: string,
): Promise<PostResponse> {
  return apiRequest<PostResponse>(`/posts/${postId}`)
}

// =====================================
// UPDATE POST
// =====================================

export async function updatePost(
  postId: string,
  input: UpdatePostInput,
): Promise<PostResponse> {
  const { media = [], ...postData } = input

  const uploadedMedia = await Promise.all(
    media.map((file) => uploadPostMedia(file)),
  )

  const body = JSON.stringify({
    ...postData,
    ...(uploadedMedia.length > 0 && {
      media: uploadedMedia,
    }),
  })

  return apiRequest<PostResponse>(`/posts/${postId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body,
  })
}

// =====================================
// DELETE POST
// =====================================

export async function deletePost(
  postId: string,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>(
    `/posts/${postId}`,
    { method: 'DELETE' },
  )
}

// =====================================
// LIKE / UNLIKE POST
// =====================================

export async function likePost(
  postId: string,
): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(
    `/posts/${postId}/like`,
    { method: 'POST' },
  )
}

export async function unlikePost(
  postId: string,
): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(
    `/posts/${postId}/like`,
    { method: 'DELETE' },
  )
}

// =====================================
// SAVED POSTS / BOOKMARKS
// =====================================

export async function getSavedPosts(
  page = 1,
  limit = 10,
): Promise<SavedPostsResponse> {
  return apiRequest<SavedPostsResponse>(
    `/posts/saved?page=${page}&limit=${limit}`,
  )
}

export async function savePost(
  postId: string,
): Promise<BookmarkResponse> {
  return apiRequest<BookmarkResponse>(
    `/posts/${postId}/save`,
    { method: 'POST' },
  )
}

export async function removeSavedPost(
  postId: string,
): Promise<BookmarkResponse> {
  return apiRequest<BookmarkResponse>(
    `/posts/${postId}/save`,
    { method: 'DELETE' },
  )
}

// =====================================
// POLL VOTING
// =====================================

export async function voteOnPoll(
  postId: string,
  optionIds: string[],
): Promise<PollActionResponse> {
  return apiRequest<PollActionResponse>(
    `/posts/${postId}/vote`,
    {
      method: 'POST',
      body: JSON.stringify({ optionIds }),
    },
  )
}

export async function removePollVote(
  postId: string,
): Promise<PollActionResponse> {
  return apiRequest<PollActionResponse>(
    `/posts/${postId}/vote`,
    { method: 'DELETE' },
  )
}
