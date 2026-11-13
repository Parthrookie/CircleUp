export interface Post {
  id: number
  communityId: string | number
  authorId?: string
  author: string
  avatar: string
  time: string
  title: string
  content: string
  likes: number
  comments: number
  tag: string
}

export const posts: Post[] = [
  {
    id: 1,
    communityId: 1,
    author: 'AnimeMaster',
    avatar: '⚡',
    time: '2 hours ago',
    title: 'Which anime has the best character development?',
    content:
      'I personally think Vinland Saga has some of the best character development. Thorfinn’s journey is incredible. What do you think?',
    likes: 248,
    comments: 56,
    tag: 'Discussion',
  },
  {
    id: 2,
    communityId: 1,
    author: 'OtakuWorld',
    avatar: '🌸',
    time: '5 hours ago',
    title: 'My favourite anime recommendations!',
    content:
      'If you enjoy emotional storytelling, I highly recommend Violet Evergarden, Your Lie in April and A Silent Voice.',
    likes: 176,
    comments: 32,
    tag: 'Recommendations',
  },
  {
    id: 3,
    communityId: 1,
    author: 'MangaFan',
    avatar: '📖',
    time: '1 day ago',
    title: 'Manga readers, what are you currently reading?',
    content:
      'Looking for some underrated manga recommendations. Share your current reads!',
    likes: 93,
    comments: 41,
    tag: 'Question',
  },
]
