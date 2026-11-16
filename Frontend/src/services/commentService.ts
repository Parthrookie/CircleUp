import { apiRequest } from './api'
import type { ApiComment } from '../types/comment'

// =====================================
// API RESPONSE TYPES
// =====================================

interface CommentResponse {
  success: boolean
  message?: string
  comment: ApiComment
}

interface CommentsResponse {
  success: boolean
  count: number
  total: number
  page: number
  totalPages: number
  comments: ApiComment[]
}

interface MessageResponse {
  success: boolean
  message: string
  deletedCount?: number
}

interface LikeResponse {
  success: boolean
  message: string
  likeCount: number
  isLiked: boolean
}

// =====================================
// INPUT TYPES
// =====================================

export interface CreateCommentInput {
  content: string
  parentComment?: string
}

export interface UpdateCommentInput {
  content: string
}

// =====================================
// CREATE COMMENT / REPLY
// =====================================

export async function createComment(
  postId: string,
  data: CreateCommentInput,
) {
  return apiRequest<CommentResponse>(`/comments/post/${postId}`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// =====================================
// GET POST COMMENTS
// =====================================

export async function getPostComments(
  postId: string,
  params?: {
    page?: number
    limit?: number
  },
) {
  const query = new URLSearchParams()

  if (params?.page) query.set('page', String(params.page))
  if (params?.limit) query.set('limit', String(params.limit))

  const queryString = query.toString()

  const endpoint = queryString
    ? `/comments/post/${postId}?${queryString}`
    : `/comments/post/${postId}`

  return apiRequest<CommentsResponse>(endpoint)
}

// =====================================
// UPDATE COMMENT
// =====================================

export async function updateComment(
  id: string,
  data: UpdateCommentInput,
) {
  return apiRequest<CommentResponse>(`/comments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// =====================================
// DELETE COMMENT
// =====================================

export async function deleteComment(id: string) {
  return apiRequest<MessageResponse>(`/comments/${id}`, {
    method: 'DELETE',
  })
}

// =====================================
// LIKE / UNLIKE COMMENT
// =====================================

export async function likeComment(id: string) {
  return apiRequest<LikeResponse>(`/comments/${id}/like`, {
    method: 'POST',
  })
}

export async function unlikeComment(id: string) {
  return apiRequest<LikeResponse>(`/comments/${id}/like`, {
    method: 'DELETE',
  })
}