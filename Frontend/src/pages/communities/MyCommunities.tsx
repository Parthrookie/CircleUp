import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Compass,
  Search,
  Users,
  Sparkles,
  X,
  SlidersHorizontal,
} from 'lucide-react'

import CommunityCard from '../../components/ui/CommunityCard'
import { getCommunities } from '../../services/communityService'
import type { Community } from '../../types/community'

export default function MyCommunities() {
  const [myCommunities, setMyCommunities] = useState<Community[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const loadMyCommunities = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await getCommunities({ mine: true })
      setMyCommunities(response.communities)
    } catch (error) {
      console.error('Failed to load your communities:', error)

      setError(
        error instanceof Error
          ? error.message
          : 'Failed to load your communities. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMyCommunities()
  }, [loadMyCommunities])

  const categories = useMemo(
    () => [
      'All',
      ...new Set(myCommunities.map((community) => community.category)),
    ],
    [myCommunities],
  )

  const filteredCommunities = useMemo(() => {
    return myCommunities.filter((community) => {
      const matchesSearch =
        community.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (community.description ?? '')
          .toLowerCase()
          .includes(searchQuery.toLowerCase())

      const matchesCategory =
        selectedCategory === 'All' ||
        community.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [myCommunities, searchQuery, selectedCategory])

  return (
    <div className="min-h-screen bg-app-bg text-text">
      

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:py-12">

        {/* Page Header */}
        <section className="group relative mb-10 overflow-hidden rounded-[2rem] border border-border bg-surface">

          {/* Background Decorations */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />
            <div className="absolute right-1/3 top-0 h-full w-px bg-gradient-to-b from-transparent via-border to-transparent opacity-50" />
          </div>

          <div className="relative flex flex-col justify-between gap-10 p-7 sm:p-9 lg:flex-row lg:items-center lg:p-12">

            {/* Left Content */}
            <div className="max-w-2xl">

              {/* Badge */}
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary shadow-sm">
                <Sparkles size={15} />
                Your Community Space
                <span className="h-1 w-1 rounded-full bg-primary" />
                <span className="text-xs font-medium opacity-80">
                  CircleUp
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Your people.
                <br />
                <span className="bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
                  Your communities.
                </span>
              </h1>

              {/* Description */}
              <p className="mt-5 max-w-lg text-sm leading-7 text-muted sm:text-base">
                Find your space, connect with like-minded people, and
                keep the conversations going in communities you love.
              </p>

              {/* Quick Info */}
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Your joined spaces
                </div>

                <div className="flex items-center gap-2">
                  <Users size={16} className="text-primary" />
                  Shared interests
                </div>
              </div>
            </div>

            {/* Right Community Overview */}
            <div className="relative w-full max-w-sm lg:w-auto">

              {/* Decorative Background */}
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/20 via-purple-500/10 to-transparent blur-xl" />

              <div className="relative overflow-hidden rounded-3xl border border-border bg-app-bg/90 p-6 shadow-xl backdrop-blur-xl sm:p-7">

                {/* Card Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Users size={18} />
                    </div>
                    Your Overview
                  </div>

                  <Sparkles size={18} className="text-primary/60" />
                </div>

                {/* Main Count */}
                <div className="mt-7 flex items-end gap-3">
                  <span className="text-6xl font-extrabold tracking-tight text-text">
                    {isLoading ? '—' : myCommunities.length}
                  </span>

                  <span className="mb-2 text-sm font-medium text-muted">
                    {myCommunities.length === 1
                      ? 'Community joined'
                      : 'Communities joined'}
                  </span>
                </div>

                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-purple-500 transition-all duration-700"
                    style={{
                      width: `${Math.min(myCommunities.length * 10, 100)}%`,
                    }}
                  />
                </div>

                {/* Footer */}
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-muted">
                    Your CircleUp journey
                  </span>

                  <span className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                    {myCommunities.length > 0 ? 'Active Member' : 'Get Started'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Community Section */}
        <section>

          {/* Section Heading */}
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Sparkles size={17} />
                <span className="text-sm font-semibold">
                  Your Collection
                </span>
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Communities you've joined
              </h2>

              <p className="mt-2 text-sm text-muted">
                Explore and manage the communities you're part of.
              </p>
            </div>

            {!isLoading && !error && myCommunities.length > 0 && (
              <span className="text-sm font-medium text-muted">
                {filteredCommunities.length} of {myCommunities.length} communities
              </span>
            )}
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="rounded-3xl border border-border bg-surface px-6 py-20 text-center">
              <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

              <h3 className="text-lg font-semibold">
                Loading your communities...
              </h3>

              <p className="mt-2 text-sm text-muted">
                Please wait while we fetch your communities.
              </p>
            </div>
          ) : error ? (
            /* Error State */
            <div className="rounded-3xl border border-border bg-surface px-6 py-16 text-center">
              <h3 className="text-xl font-bold">
                Couldn't load your communities
              </h3>

              <p className="mt-2 text-sm text-muted">
                {error}
              </p>

              <button
                onClick={loadMyCommunities}
                className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Try Again
              </button>
            </div>
          ) : myCommunities.length > 0 ? (
            <>
              {/* Search & Filter Toolbar */}
              <div className="mb-7 rounded-2xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-col gap-4">

                  {/* Search Input */}
                  <div className="relative">
                    <Search
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                    />

                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search your communities..."
                      className="w-full rounded-xl border border-border bg-app-bg py-3.5 pl-12 pr-11 text-sm text-text outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />

                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition hover:text-text"
                        aria-label="Clear search"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>

                  {/* Category Filters */}
                  <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
                    <div className="flex shrink-0 items-center gap-2 text-sm font-medium text-muted">
                      <SlidersHorizontal size={17} />
                      <span>Filter by:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {categories.map((category) => (
                        <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                            selectedCategory === category
                              ? 'border-primary bg-primary text-white shadow-sm shadow-primary/20'
                              : 'border-border bg-app-bg text-muted hover:border-primary/40 hover:text-text'
                          }`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Community Cards */}
              {filteredCommunities.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCommunities.map((community) => (
                    <CommunityCard
                      key={community._id}
                      community={community}
                    />
                  ))}
                </div>
              ) : (
                /* No Search Results */
                <div className="rounded-3xl border border-border bg-surface px-6 py-16 text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Search size={25} />
                  </div>

                  <h3 className="text-xl font-bold">
                    No matching communities
                  </h3>

                  <p className="mt-2 text-sm text-muted">
                    Try another search term or select a different category.
                  </p>

                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedCategory('All')
                    }}
                    className="mt-5 rounded-xl bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/20"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-center sm:py-20">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-purple-500/10 blur-3xl" />

              <div className="relative">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                  <Users size={36} />
                </div>

                <h2 className="text-2xl font-bold sm:text-3xl">
                  Your community journey starts here
                </h2>

                <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
                  You haven't joined any communities yet.
                  Discover interesting groups, meet like-minded people,
                  and start building connections.
                </p>

                <Link
                  to="/explore"
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary-hover"
                >
                  <Compass size={18} />
                  Explore Communities
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}