import { apiRequest } from './api'
import type { Community } from '../types/community'

// =====================================
// API RESPONSE TYPES
// =====================================

interface CommunitiesResponse {
  success: boolean
  count: number
  communities: Community[]
}

interface CommunityResponse {
  success: boolean
  community: Community
}

interface MessageResponse {
  success: boolean
  message: string
  memberCount?: number
}

interface JoinRequestsResponse {
  success: boolean
  count: number
  joinRequests: Community['joinRequests']
}

// =====================================
// GET COMMUNITIES
// =====================================

export async function getCommunities(params?: {
  search?: string
  category?: string
  mine?: boolean
}) {
  const query = new URLSearchParams()

  if (params?.search) query.set('search', params.search)
  if (params?.category) query.set('category', params.category)
  if (params?.mine) query.set('mine', 'true')

  const queryString = query.toString()

  const endpoint = queryString
    ? `/communities?${queryString}`
    : '/communities'

  return apiRequest<CommunitiesResponse>(endpoint)
}

// =====================================
// GET SINGLE COMMUNITY
// =====================================

export async function getCommunityById(id: string) {
  return apiRequest<CommunityResponse>(`/communities/${id}`)
}

// =====================================
// CREATE COMMUNITY
// =====================================

export interface CreateCommunityInput {
  name: string
  category: string
  description?: string
  icon?: string
  color?: string
  banner?: string
  rules?: string[]
  privacy?: 'public' | 'private'
}

export async function createCommunity(data: CreateCommunityInput) {
  return apiRequest<CommunityResponse>('/communities', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// =====================================
// UPDATE COMMUNITY
// =====================================

export async function updateCommunity(
  id: string,
  data: Partial<CreateCommunityInput>,
) {
  return apiRequest<CommunityResponse>(`/communities/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// =====================================
// DELETE COMMUNITY
// =====================================

export async function deleteCommunity(id: string) {
  return apiRequest<MessageResponse>(`/communities/${id}`, {
    method: 'DELETE',
  })
}

// =====================================
// JOIN / LEAVE COMMUNITY
// =====================================

export async function joinCommunity(id: string) {
  return apiRequest<MessageResponse>(`/communities/${id}/join`, {
    method: 'POST',
  })
}

export async function leaveCommunity(id: string) {
  return apiRequest<MessageResponse>(`/communities/${id}/leave`, {
    method: 'POST',
  })
}

// =====================================
// PRIVATE COMMUNITY REQUESTS
// =====================================

export async function requestToJoinCommunity(id: string) {
  return apiRequest<MessageResponse>(`/communities/${id}/request-join`, {
    method: 'POST',
  })
}

export async function getJoinRequests(id: string) {
  return apiRequest<JoinRequestsResponse>(
    `/communities/${id}/join-requests`,
  )
}

export async function approveJoinRequest(
  communityId: string,
  userId: string,
) {
  return apiRequest<MessageResponse>(
    `/communities/${communityId}/join-requests/${userId}/approve`,
    { method: 'POST' },
  )
}

export async function rejectJoinRequest(
  communityId: string,
  userId: string,
) {
  return apiRequest<MessageResponse>(
    `/communities/${communityId}/join-requests/${userId}/reject`,
    { method: 'POST' },
  )
}

// =====================================
// MEMBER MANAGEMENT
// =====================================

export async function removeCommunityMember(
  communityId: string,
  userId: string,
) {
  return apiRequest<MessageResponse>(
    `/communities/${communityId}/members/${userId}`,
    { method: 'DELETE' },
  )
}

export async function promoteMember(
  communityId: string,
  userId: string,
) {
  return apiRequest<MessageResponse>(
    `/communities/${communityId}/members/${userId}/promote`,
    { method: 'PUT' },
  )
}

export async function demoteModerator(
  communityId: string,
  userId: string,
) {
  return apiRequest<MessageResponse>(
    `/communities/${communityId}/members/${userId}/demote`,
    { method: 'PUT' },
  )
}