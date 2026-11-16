// Existing frontend comment structure
export interface Comment {
  id: number
  postId: number
  author: string
  avatar: string
  content: string
  time: string
}

// MongoDB comment structure
export interface ApiComment {
  _id: string
  post: string
  author: {
    _id: string
    name: string
    username?: string
    avatar: string
  }
  parentComment: string | null
  content: string
  likes: string[]
  isEdited: boolean
  createdAt: string
  updatedAt: string
}