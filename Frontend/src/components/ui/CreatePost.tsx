import { useEffect, useState } from 'react'
import { Send, X, Image, MessageSquare, ChevronDown } from 'lucide-react'
import { getCommunities } from '../../services/communityService'
import type { Community } from '../../types/community'

interface CreatePostProps {
  communityId?: string
  initialPost?: {
    id: number
    communityId: string | number
    title: string
    content: string
    tag: string
  }
  onClose?: () => void
  onSubmit?: (post: {
    communityId: string
    title: string
    content: string
    tag: string
  }) => void
}

function CreatePost({
  communityId,
  initialPost,
  onClose,
  onSubmit,
}: CreatePostProps) {
 const [title, setTitle] = useState(initialPost?.title || '')
const [content, setContent] = useState(initialPost?.content || '')
const [allCommunities, setAllCommunities] = useState<Community[]>([])

const [selectedCommunity, setSelectedCommunity] = useState(
  String(initialPost?.communityId ?? communityId ?? ''),
)

useEffect(() => {
  let isMounted = true

  const loadCommunities = async () => {
    try {
      const response = await getCommunities()

      if (!isMounted) return

      setAllCommunities(response.communities)

      if (!communityId && !initialPost) {
        setSelectedCommunity(
          (previous) => previous || response.communities[0]?._id || '',
        )
      }
    } catch (error) {
      console.error('Failed to load communities:', error)
    }
  }

  loadCommunities()

  return () => {
    isMounted = false
  }
}, [communityId, initialPost?.communityId])

const [tag, setTag] = useState(initialPost?.tag || 'Discussion')

  const [error, setError] = useState('')

  const postTypes = [
    'Discussion',
    'Question',
    'Recommendations',
    'Announcement',
    'Showcase',
  ]

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!selectedCommunity) {
      setError('Please select a community.')
      return
    }

    if (!title.trim() || !content.trim()) {
      setError('Please fill in all fields.')
      return
    }

    onSubmit?.({
      communityId: selectedCommunity,
      title: title.trim(),
      content: content.trim(),
      tag,
    })

    setTitle('')
    setContent('')
    setTag('Discussion')

    if (!communityId) {
      setSelectedCommunity('')
    }

    onClose?.()
  }

  return (
    <div className="w-full rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">

        <div>
         <h2 className="text-xl font-bold text-gray-900">
  {initialPost ? 'Edit Post' : 'Create a Post'}
</h2>

          <p className="mt-1 text-sm text-gray-500">
  {initialPost
    ? 'Make changes to your community post.'
    : 'Share something with your community.'}
</p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        )}

      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Community Selection */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Select Community
          </label>

          <div className="relative">

            <select
              value={selectedCommunity}
              onChange={(e) => setSelectedCommunity(e.target.value)}
              disabled={Boolean(communityId)}
              required
              className="w-full appearance-none rounded-xl border border-gray-200 bg-[#faf9ff] px-4 py-3 pr-10 text-sm text-gray-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <option value="">Choose a community</option>

              {allCommunities.map((community) => (
                <option
                  key={community._id}
                  value={community._id}
                >
                  {community.name}
                </option>
              ))}

            </select>

            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

          </div>
        </div>

        {/* Post Title */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Post Title
          </label>

          <input
            type="text"
            placeholder="Give your post an interesting title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
            className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {title.length}/120
          </p>
        </div>

        {/* Post Content */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            What's on your mind?
          </label>

          <textarea
            placeholder="Share your thoughts, ideas or questions..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={2000}
            rows={6}
            required
            className="w-full resize-none rounded-xl border border-gray-200 bg-[#faf9ff] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {content.length}/2000
          </p>
        </div>

        {/* Post Type */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Post Type
          </label>

          <div className="flex flex-wrap gap-2">
            {postTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTag(type)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  tag === type
                    ? 'border-violet-500 bg-violet-50 text-violet-700'
                    : 'border-gray-200 text-gray-500 hover:border-violet-300'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Image size={16} />
            <MessageSquare size={16} />
            Community discussion
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            {initialPost ? 'Save Changes' : 'Publish Post'}
            <Send size={16} />
          </button>

        </div>

      </form>

    </div>
  )
}

export default CreatePost