
import { apiRequest } from './api'

import { uploadPostMedia } from "./cloudinaryService";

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

function createPostBody(
  input: CreatePostInput | UpdatePostInput,
): FormData | string {
  const media = input.media ?? []

  // Keep ordinary text posts as JSON.
  if (media.length === 0) {
    const { media: _media, ...jsonInput } = input

    return JSON.stringify(jsonInput)
  }

  const formData = new FormData()

  Object.entries(input).forEach(([key, value]) => {
    if (key === 'media' || value === undefined || value === null) {
      return
    }

    if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value))
    } else {
      formData.append(key, String(value))
    }
  })

  // The backend upload middleware expects the field name "media".
  media.forEach((file) => {
    formData.append('media', file)
  })

  return formData
}

function getRequestOptions(
  method: 'POST' | 'PUT',
  body: FormData | string,
): RequestInit {
  return {
    method,
    body,
    ...(typeof body === 'string'
      ? {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      : {}),
  }
}

// Create post
export async function createPost(
  input: CreatePostInput
): Promise<PostResponse> {
  const { media = [], ...postData } = input;

  // Upload selected files directly to Cloudinary.
  const uploadedMedia = await Promise.all(
    media.map((file) => uploadPostMedia(file))
  );

  // Send post data and uploaded media details to our backend.
  const body = JSON.stringify({
    ...postData,
    media: uploadedMedia,
  });

  return apiRequest<PostResponse>("/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body,
  });
}

// Get community posts
export async function getCommunityPosts(
  communityId: string,
  page = 1,
  limit = 10,
): Promise<PostsResponse> {
  return apiRequest<PostsResponse>(
    `/posts/community/${communityId}?page=${page}&limit=${limit}`,
  )
}

// Get global feed posts
// Get global feed posts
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

  // Send the seed only for the For You feed.
  if (tab === 'for-you' && seed) {
    params.set('seed', seed)
  }

  return apiRequest<PostsResponse>(
    `/posts/feed?${params.toString()}`,
  )
}

// Get posts created by the authenticated user
export async function getUserPosts(
  page = 1,
  limit = 50,
): Promise<PostsResponse> {
  return apiRequest<PostsResponse>(
    `/posts/user?page=${page}&limit=${limit}`,
  )
}

// Get single post
export async function getPostById(
  postId: string,
): Promise<PostResponse> {
  return apiRequest<PostResponse>(`/posts/${postId}`)
}

// Update post
export async function updatePost(
  postId: string,
  input: UpdatePostInput
): Promise<PostResponse> {
  const { media = [], ...postData } = input;

  // Upload replacement media directly to Cloudinary.
  const uploadedMedia = await Promise.all(
    media.map((file) => uploadPostMedia(file))
  );

  const body = JSON.stringify({
    ...postData,
    ...(uploadedMedia.length > 0 && {
      media: uploadedMedia,
    }),
  });

  return apiRequest<PostResponse>(`/posts/${postId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body,
  });
}

// Delete post
export async function deletePost(
  postId: string,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>(
    `/posts/${postId}`,
    { method: 'DELETE' },
  )
}

// Like post
export async function likePost(
  postId: string,
): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(
    `/posts/${postId}/like`,
    { method: 'POST' },
  )
}

// Unlike post
export async function unlikePost(
  postId: string,
): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(
    `/posts/${postId}/like`,
    { method: 'DELETE' },
  )
}

// Get posts bookmarked by the authenticated user
export async function getSavedPosts(
  page = 1,
  limit = 10,
): Promise<SavedPostsResponse> {
  return apiRequest<SavedPostsResponse>(
    `/posts/saved?page=${page}&limit=${limit}`,
  )
}

// Bookmark a post
export async function savePost(
  postId: string,
): Promise<BookmarkResponse> {
  return apiRequest<BookmarkResponse>(
    `/posts/${postId}/save`,
    { method: 'POST' },
  )
}

// Remove a bookmark
export async function removeSavedPost(
  postId: string,
): Promise<BookmarkResponse> {
  return apiRequest<BookmarkResponse>(
    `/posts/${postId}/save`,
    { method: 'DELETE' },
  )
}

// Vote on poll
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

// Remove poll vote
export async function removePollVote(
  postId: string,
): Promise<PollActionResponse> {
  return apiRequest<PollActionResponse>(
    `/posts/${postId}/vote`,
    { method: 'DELETE' },
  )
}