export type PostType = 'text' | 'image' | 'video' | 'poll'

export interface PostAuthor {
  _id: string
  name: string
  username?: string
  avatar: string
}

export interface PostCommunity {
  _id: string
  name: string
  slug?: string
  icon?: string
  color?: string
}

export interface PostMedia {
  type: 'image' | 'video'
  url: string
  publicId: string
  thumbnailUrl?: string
  format?: string
  width?: number
  height?: number
  size?: number
  duration?: number
}

export interface PollOption {
  _id: string
  text: string
  votes?: string[]
  voteCount?: number
  percentage?: number
}

export interface PostPoll {
  question: string
  options: PollOption[]
  allowMultipleVotes: boolean
  expiresAt?: string | null
  isExpired?: boolean
  totalVotes?: number
  selectedOptionIds?: string[]
}

export interface PostLinkPreview {
  url: string
  title?: string
  description?: string
  image?: string
  siteName?: string
}

export interface ApiPost {
  _id: string
  type: PostType
  title: string
  content: string
  tag?: string

  author: PostAuthor
  community: PostCommunity

  media: PostMedia[]
  poll?: PostPoll

  likes: string[]
  hashtags: string[]
  mentions: string[]

  isSpoiler: boolean
  spoilerLabel?: string

  linkPreview?: PostLinkPreview

  commentCount?: number
  isBookmarked?: boolean

  createdAt: string
  updatedAt: string
}