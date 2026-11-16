import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'

import {
  Send,
  X,
  Image,
  MessageSquare,
  ChevronDown,
  Video,
  Plus,
  Trash2,
  Link as LinkIcon,
  BarChart3,
  Eye,
  EyeOff,
} from 'lucide-react'

import { getCommunities } from '../../services/communityService'
import type { Community } from '../../types/community'
import type { ApiPost } from '../../types/post'

interface PostSubmitData {
  communityId: string
  title: string
  content: string
  tag: string
  type: 'text' | 'image' | 'video' | 'poll'
  media: File[]
  poll?: {
    question: string
    options: { text: string }[]
    allowMultipleVotes: boolean
    expiresAt: string | null
  }
  hashtags: string[]
  mentions: string[]
  isSpoiler: boolean
  spoilerLabel?: string
  linkPreview?: {
    url: string
    title?: string
    description?: string
    image?: string
    siteName?: string
  }
}

interface CreatePostProps {
  communityId?: string
  initialPost?: ApiPost
  onClose?: () => void
  onSubmit?: (post: PostSubmitData) => Promise<void> | void
}

interface SelectedMedia {
  file: File
  preview: string
  type: 'image' | 'video'
}

const MAX_IMAGES = 10
const MAX_VIDEO_SIZE = 100 * 1024 * 1024
const MAX_IMAGE_SIZE = 10 * 1024 * 1024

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
    initialPost?.community._id || communityId || '',
  )

  const [tag, setTag] = useState(initialPost?.tag || 'Discussion')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Post media
  const [selectedMedia, setSelectedMedia] = useState<SelectedMedia[]>([])
  const [existingMedia] = useState(initialPost?.media || [])

  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const selectedMediaRef = useRef<SelectedMedia[]>([])

  // Poll
  const [showPoll, setShowPoll] = useState(
    Boolean(initialPost?.poll),
  )
  const [pollQuestion, setPollQuestion] = useState(
    initialPost?.poll?.question || '',
  )
  const [pollOptions, setPollOptions] = useState(
    initialPost?.poll?.options.map((option) => option.text) || ['', ''],
  )
  const [allowMultipleVotes, setAllowMultipleVotes] = useState(
    initialPost?.poll?.allowMultipleVotes || false,
  )
  const [pollDuration, setPollDuration] = useState('7')

  // Hashtags and mentions
  const [hashtagsText, setHashtagsText] = useState(
    initialPost?.hashtags?.join(', ') || '',
  )
  const [mentionsText, setMentionsText] = useState(
    initialPost?.mentions?.join(', ') || '',
  )

  // Spoiler
  const [isSpoiler, setIsSpoiler] = useState(
    initialPost?.isSpoiler || false,
  )
  const [spoilerLabel, setSpoilerLabel] = useState(
    initialPost?.spoilerLabel || '',
  )

  // Link preview
  const [showLinkPreview, setShowLinkPreview] = useState(
    Boolean(initialPost?.linkPreview),
  )
  const [linkUrl, setLinkUrl] = useState(
    initialPost?.linkPreview?.url || '',
  )
  const [linkTitle, setLinkTitle] = useState(
    initialPost?.linkPreview?.title || '',
  )
  const [linkDescription, setLinkDescription] = useState(
    initialPost?.linkPreview?.description || '',
  )
  const [linkImage, setLinkImage] = useState(
    initialPost?.linkPreview?.image || '',
  )
  const [linkSiteName, setLinkSiteName] = useState(
    initialPost?.linkPreview?.siteName || '',
  )

  const postTypes = [
    'Discussion',
    'Question',
    'Recommendations',
    'Announcement',
    'Showcase',
  ]

  // Load communities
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
  }, [communityId, initialPost?._id])

useEffect(() => {
  selectedMediaRef.current = selectedMedia
}, [selectedMedia])

useEffect(() => {
  return () => {
    selectedMediaRef.current.forEach((media) => {
      URL.revokeObjectURL(media.preview)
    })
  }
}, [])

  // Clean up generated preview URLs
  useEffect(() => {
    return () => {
      selectedMedia.forEach((media) => {
        URL.revokeObjectURL(media.preview)
      })
    }
  }, [selectedMedia])

  // Add selected images
  const handleImageSelection = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files || [])

    if (!files.length) return

    setError('')

    if (selectedMedia.some((media) => media.type === 'video')) {
      setError('Remove the selected video before adding images.')
      event.target.value = ''
      return
    }

    const currentCount = selectedMedia.length
    const remainingSlots = MAX_IMAGES - currentCount

    if (remainingSlots <= 0) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`)
      event.target.value = ''
      return
    }

    const validFiles: SelectedMedia[] = []

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setError('Please select valid image files.')
        continue
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(`${file.name} exceeds the 10 MB image limit.`)
        continue
      }

      if (validFiles.length >= remainingSlots) {
        setError(`You can upload a maximum of ${MAX_IMAGES} images.`)
        break
      }

      validFiles.push({
        file,
        preview: URL.createObjectURL(file),
        type: 'image',
      })
    }

    setSelectedMedia((previous) => [...previous, ...validFiles])
    event.target.value = ''
  }

  // Add one video
  const handleVideoSelection = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')

    if (selectedMedia.length > 0) {
      setError('Remove the selected images before adding a video.')
      event.target.value = ''
      return
    }

    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_VIDEO_SIZE) {
      setError('The video exceeds the 100 MB limit.')
      event.target.value = ''
      return
    }

    setSelectedMedia([
      {
        file,
        preview: URL.createObjectURL(file),
        type: 'video',
      },
    ])

    event.target.value = ''
  }

  // Remove selected media
  const removeSelectedMedia = (index: number) => {
    setSelectedMedia((previous) => {
      const item = previous[index]

      if (item) {
        URL.revokeObjectURL(item.preview)
      }

      return previous.filter((_, itemIndex) => itemIndex !== index)
    })
  }

  // Poll option management
  const addPollOption = () => {
    if (pollOptions.length >= 6) return

    setPollOptions((previous) => [...previous, ''])
  }

  const updatePollOption = (index: number, value: string) => {
    setPollOptions((previous) =>
      previous.map((option, optionIndex) =>
        optionIndex === index ? value : option,
      ),
    )
  }

  const removePollOption = (index: number) => {
    if (pollOptions.length <= 2) return

    setPollOptions((previous) =>
      previous.filter((_, optionIndex) => optionIndex !== index),
    )
  }

  // Convert comma-separated input into arrays
  const parseList = (value: string) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => item.replace(/^[@#]/, ''))

  // Determine post type
  const getPostType = (): PostSubmitData['type'] => {
    if (showPoll) return 'poll'

    if (selectedMedia[0]?.type === 'video') return 'video'

    if (selectedMedia.length > 0) return 'image'

    return 'text'
  }

  // Submit post
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!selectedCommunity) {
      setError('Please select a community.')
      return
    }

    if (!title.trim()) {
      setError('Please enter a post title.')
      return
    }

    if (!content.trim() && !selectedMedia.length && !showPoll) {
      setError('Please add some content, media or a poll.')
      return
    }

    if (showPoll) {
      if (!pollQuestion.trim()) {
        setError('Please enter a poll question.')
        return
      }

      if (
        pollOptions.length < 2 ||
        pollOptions.some((option) => !option.trim())
      ) {
        setError('Please complete at least two poll options.')
        return
      }

      if (pollOptions.length > 6) {
        setError('A poll can have a maximum of six options.')
        return
      }
    }

    let linkPreview: PostSubmitData['linkPreview']

    if (showLinkPreview && linkUrl.trim()) {
      try {
        const parsedUrl = new URL(linkUrl.trim())

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          throw new Error()
        }

        linkPreview = {
          url: parsedUrl.toString(),
          title: linkTitle.trim(),
          description: linkDescription.trim(),
          image: linkImage.trim(),
          siteName: linkSiteName.trim(),
        }
      } catch {
        setError('Please enter a valid link starting with https:// or http://.')
        return
      }
    } else if (showLinkPreview) {
      setError('Please enter a link URL.')
      return
    }

    if (isSubmitting) return

    const pollExpiresAt =
      showPoll && pollDuration !== 'never'
        ? new Date(
            Date.now() + Number(pollDuration) * 24 * 60 * 60 * 1000,
          ).toISOString()
        : null

    const postData: PostSubmitData = {
      communityId: selectedCommunity,
      title: title.trim(),
      content: content.trim(),
      tag,
      type: getPostType(),
      media: selectedMedia.map((item) => item.file),
      hashtags: parseList(hashtagsText),
      mentions: parseList(mentionsText),
      isSpoiler,
      spoilerLabel: isSpoiler ? spoilerLabel.trim() : '',
      ...(showPoll
        ? {
            poll: {
              question: pollQuestion.trim(),
              options: pollOptions.map((option) => ({
                text: option.trim(),
              })),
              allowMultipleVotes,
              expiresAt: pollExpiresAt,
            },
          }
        : {}),
      ...(linkPreview ? { linkPreview } : {}),
    }

    setIsSubmitting(true)

    try {
      await onSubmit?.(postData)

      setTitle('')
      setContent('')
      setTag('Discussion')
      setSelectedMedia([])
      setShowPoll(false)
      setPollQuestion('')
      setPollOptions(['', ''])
      setAllowMultipleVotes(false)
      setHashtagsText('')
      setMentionsText('')
      setIsSpoiler(false)
      setSpoilerLabel('')
      setShowLinkPreview(false)
      setLinkUrl('')
      setLinkTitle('')
      setLinkDescription('')
      setLinkImage('')
      setLinkSiteName('')

      if (!communityId) {
        setSelectedCommunity('')
      }

      onClose?.()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-[#faf9ff] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:opacity-60'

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
            disabled={isSubmitting}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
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
              onChange={(event) =>
                setSelectedCommunity(event.target.value)
              }
              disabled={Boolean(communityId || initialPost) || isSubmitting}
              required
              className={`${inputClass} appearance-none pr-10`}
            >
              <option value="">Choose a community</option>

              {allCommunities.map((community) => (
                <option key={community._id} value={community._id}>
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
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            required
            disabled={isSubmitting}
            className={inputClass}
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
            onChange={(event) => setContent(event.target.value)}
            maxLength={2000}
            rows={6}
            disabled={isSubmitting}
            className={`${inputClass} resize-none`}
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
                disabled={isSubmitting}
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

        {/* Media Upload */}
        <div className="rounded-xl border border-gray-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <label className="text-sm font-semibold text-gray-700">
              Photos and Videos
            </label>

            <span className="text-xs text-gray-400">
              Up to 10 images or 1 video
            </span>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleImageSelection}
          />

          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            hidden
            onChange={handleVideoSelection}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={
                isSubmitting ||
                selectedMedia.some((media) => media.type === 'video') ||
                selectedMedia.length >= MAX_IMAGES
              }
              className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-medium text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Image size={17} />
              Add Photos
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              disabled={isSubmitting || selectedMedia.length > 0}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Video size={17} />
              Add Video
            </button>
          </div>

          <p className="mt-2 text-xs text-gray-400">
            You can select multiple photos in one file-picker action.
            Images: 10 MB each. Video: 100 MB.
          </p>

          {/* Existing Media */}
          {initialPost && existingMedia.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-gray-600">
                Existing attachments
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {existingMedia.map((media, index) => (
                  <div
                    key={media.publicId || index}
                    className="overflow-hidden rounded-lg border border-gray-200"
                  >
                    {media.type === 'image' ? (
                      <img
                        src={media.url}
                        alt={`Existing attachment ${index + 1}`}
                        className="h-28 w-full object-cover"
                      />
                    ) : (
                      <video
                        src={media.url}
                        className="h-28 w-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Existing attachments remain unchanged unless you select new
                files. Selecting new files replaces the existing attachments.
              </p>
            </div>
          )}

          {/* New Media Previews */}
          {selectedMedia.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-gray-600">
                Selected attachments ({selectedMedia.length})
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {selectedMedia.map((media, index) => (
                  <div
                    key={media.preview}
                    className="group relative overflow-hidden rounded-lg border border-gray-200"
                  >
                    {media.type === 'image' ? (
                      <img
                        src={media.preview}
                        alt={`Selected image ${index + 1}`}
                        className="h-28 w-full object-cover"
                      />
                    ) : (
                      <video
                        src={media.preview}
                        className="h-28 w-full object-cover"
                        controls
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => removeSelectedMedia(index)}
                      disabled={isSubmitting}
                      aria-label="Remove attachment"
                      className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white opacity-100 transition hover:bg-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Poll */}
        <div className="rounded-xl border border-gray-200 p-4">
          <button
            type="button"
            onClick={() => setShowPoll((previous) => !previous)}
            disabled={isSubmitting}
            className="flex w-full items-center justify-between"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <BarChart3 size={18} className="text-violet-600" />
              Create a Poll
            </span>

            <span className="text-sm font-medium text-violet-600">
              {showPoll ? 'Remove Poll' : 'Add Poll'}
            </span>
          </button>

          {showPoll && (
            <div className="mt-4 space-y-3">
              <input
                value={pollQuestion}
                onChange={(event) => setPollQuestion(event.target.value)}
                placeholder="Ask your community a question..."
                maxLength={300}
                disabled={isSubmitting}
                className={inputClass}
              />

              {pollOptions.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={option}
                    onChange={(event) =>
                      updatePollOption(index, event.target.value)
                    }
                    placeholder={`Option ${index + 1}`}
                    maxLength={100}
                    disabled={isSubmitting}
                    className={inputClass}
                  />

                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removePollOption(index)}
                      disabled={isSubmitting}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      aria-label="Remove poll option"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
              ))}

              {pollOptions.length < 6 && (
                <button
                  type="button"
                  onClick={addPollOption}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-800"
                >
                  <Plus size={16} />
                  Add Option
                </button>
              )}

              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={allowMultipleVotes}
                  onChange={(event) =>
                    setAllowMultipleVotes(event.target.checked)
                  }
                  disabled={isSubmitting}
                  className="h-4 w-4 accent-violet-600"
                />
                Allow multiple selections
              </label>

              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-600">
                  Poll Duration
                </label>

                <select
                  value={pollDuration}
                  onChange={(event) =>
                    setPollDuration(event.target.value)
                  }
                  disabled={isSubmitting}
                  className={inputClass}
                >
                  <option value="1">1 day</option>
                  <option value="3">3 days</option>
                  <option value="7">7 days</option>
                  <option value="never">No expiration</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Hashtags */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Hashtags
          </label>

          <input
            value={hashtagsText}
            onChange={(event) => setHashtagsText(event.target.value)}
            placeholder="anime, gaming, discussion"
            disabled={isSubmitting}
            className={inputClass}
          />

          <p className="mt-1 text-xs text-gray-400">
            Separate hashtags with commas. You don't need to type #.
          </p>
        </div>

        {/* Mentions */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Mentions
          </label>

          <input
            value={mentionsText}
            onChange={(event) => setMentionsText(event.target.value)}
            placeholder="alex, sam"
            disabled={isSubmitting}
            className={inputClass}
          />

          <p className="mt-1 text-xs text-gray-400">
            Enter usernames separated by commas, without @.
          </p>
        </div>

        {/* Spoiler */}
        <div className="rounded-xl border border-gray-200 p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={isSpoiler}
              onChange={(event) => setIsSpoiler(event.target.checked)}
              disabled={isSubmitting}
              className="h-4 w-4 accent-violet-600"
            />

            {isSpoiler ? (
              <EyeOff size={17} className="text-violet-600" />
            ) : (
              <Eye size={17} className="text-violet-600" />
            )}

            Mark this post as a spoiler
          </label>

          {isSpoiler && (
            <input
              value={spoilerLabel}
              onChange={(event) => setSpoilerLabel(event.target.value)}
              placeholder="Spoiler warning label (optional)"
              maxLength={100}
              disabled={isSubmitting}
              className={`${inputClass} mt-3`}
            />
          )}
        </div>

        {/* Link Preview */}
        <div className="rounded-xl border border-gray-200 p-4">
          <button
            type="button"
            onClick={() =>
              setShowLinkPreview((previous) => !previous)
            }
            disabled={isSubmitting}
            className="flex w-full items-center justify-between"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <LinkIcon size={17} className="text-violet-600" />
              Link Preview
            </span>

            <span className="text-sm font-medium text-violet-600">
              {showLinkPreview ? 'Remove' : 'Add Link'}
            </span>
          </button>

          {showLinkPreview && (
            <div className="mt-4 space-y-3">
              <input
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="https://example.com"
                disabled={isSubmitting}
                className={inputClass}
              />

              <input
                value={linkTitle}
                onChange={(event) => setLinkTitle(event.target.value)}
                placeholder="Link title"
                disabled={isSubmitting}
                className={inputClass}
              />

              <textarea
                value={linkDescription}
                onChange={(event) =>
                  setLinkDescription(event.target.value)
                }
                placeholder="Short link description"
                rows={2}
                disabled={isSubmitting}
                className={`${inputClass} resize-none`}
              />

              <input
                value={linkImage}
                onChange={(event) => setLinkImage(event.target.value)}
                placeholder="Preview image URL (optional)"
                disabled={isSubmitting}
                className={inputClass}
              />

              <input
                value={linkSiteName}
                onChange={(event) =>
                  setLinkSiteName(event.target.value)
                }
                placeholder="Website name (optional)"
                disabled={isSubmitting}
                className={inputClass}
              />

              <p className="text-xs text-gray-400">
                Add the preview details manually. Automatic website metadata
                fetching is not included in this composer.
              </p>
            </div>
          )}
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
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {isSubmitting
              ? 'Saving...'
              : initialPost
                ? 'Save Changes'
                : 'Publish Post'}

            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost