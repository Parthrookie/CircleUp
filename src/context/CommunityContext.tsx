import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

interface CommunityContextType {
  joinedCommunities: number[]
  joinCommunity: (communityId: number) => void
  leaveCommunity: (communityId: number) => void
  isJoined: (communityId: number) => boolean
}

const CommunityContext = createContext<CommunityContextType | undefined>(
  undefined,
)

function getSavedCommunities(): number[] {
  try {
    const saved = localStorage.getItem('joinedCommunities')

    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)

    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (id): id is number => typeof id === 'number',
    )
  } catch {
    return []
  }
}

export function CommunityProvider({ children }: { children: ReactNode }) {
  const [joinedCommunities, setJoinedCommunities] =
    useState<number[]>(getSavedCommunities)

  const joinCommunity = (communityId: number) => {
    setJoinedCommunities((previous) => {
      if (previous.includes(communityId)) return previous

      const updated = [...previous, communityId]

      localStorage.setItem(
        'joinedCommunities',
        JSON.stringify(updated),
      )

      return updated
    })
  }

  const leaveCommunity = (communityId: number) => {
    setJoinedCommunities((previous) => {
      const updated = previous.filter((id) => id !== communityId)

      localStorage.setItem(
        'joinedCommunities',
        JSON.stringify(updated),
      )

      return updated
    })
  }

  const isJoined = (communityId: number) =>
    joinedCommunities.includes(communityId)

  return (
    <CommunityContext.Provider
      value={{
        joinedCommunities,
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