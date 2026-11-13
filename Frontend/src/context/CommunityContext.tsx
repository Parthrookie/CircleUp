import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { useAuth } from './AuthContext'
import {
  getCommunities,
  joinCommunity as joinCommunityRequest,
  leaveCommunity as leaveCommunityRequest,
} from '../services/communityService'

interface CommunityContextType {
  joinedCommunities: string[]
  isLoading: boolean
  refreshCommunities: () => Promise<void>
  joinCommunity: (communityId: string) => Promise<void>
  leaveCommunity: (communityId: string) => Promise<void>
  isJoined: (communityId: string) => boolean
}

const CommunityContext = createContext<CommunityContextType | undefined>(
  undefined,
)

export function CommunityProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth()

  const [joinedCommunities, setJoinedCommunities] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refreshCommunities = useCallback(async () => {
    if (!user) {
      setJoinedCommunities([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const response = await getCommunities({ mine: true })

      setJoinedCommunities(
        response.communities.map((community) => community._id),
      )
    } catch (error) {
      console.error('Failed to load joined communities:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (isAuthLoading) return

    let isActive = true

    const loadCommunities = async () => {
      if (!user) {
        setJoinedCommunities([])
        setIsLoading(false)
        return
      }

      setIsLoading(true)

      try {
        const response = await getCommunities({ mine: true })

        if (isActive) {
          setJoinedCommunities(
            response.communities.map((community) => community._id),
          )
        }
      } catch (error) {
        if (isActive) {
          console.error('Failed to load joined communities:', error)
          setJoinedCommunities([])
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadCommunities()

    return () => {
      isActive = false
    }
  }, [user, isAuthLoading])

  const joinCommunity = async (communityId: string) => {
    await joinCommunityRequest(communityId)

    setJoinedCommunities((previous) =>
      previous.includes(communityId)
        ? previous
        : [...previous, communityId],
    )
  }

  const leaveCommunity = async (communityId: string) => {
    await leaveCommunityRequest(communityId)

    setJoinedCommunities((previous) =>
      previous.filter((id) => id !== communityId),
    )
  }

  const isJoined = (communityId: string) =>
    joinedCommunities.includes(communityId)

  return (
    <CommunityContext.Provider
      value={{
        joinedCommunities,
        isLoading,
        refreshCommunities,
        joinCommunity,
        leaveCommunity,
        isJoined,
      }}
    >
      {children}
    </CommunityContext.Provider>
  )
}

export function useCommunities() {
  const context = useContext(CommunityContext)

  if (!context) {
    throw new Error(
      'useCommunities must be used inside CommunityProvider',
    )
  }

  return context
}