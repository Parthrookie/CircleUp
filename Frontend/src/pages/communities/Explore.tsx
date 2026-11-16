import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Compass,
  Users,
  Sparkles,
  ArrowRight,
  X,
  Plus,
  Globe2,
} from "lucide-react";


import CommunityCard from "../../components/ui/CommunityCard";

import { getCommunities } from "../../services/communityService";

import type { Community } from "../../types/community";

const categories = [
  "All",
  "Anime",
  "Gaming",
  "Technology",
  "Art",
  "Books",
  "Photography",
  "Fitness",
  "Music",
];

function Explore() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // MongoDB communities
  const [allCommunities, setAllCommunities] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // FETCH COMMUNITIES
  // --------------------------------------------------

  const loadCommunities = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getCommunities();

      setAllCommunities(response.communities);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load communities. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCommunities();
  }, [loadCommunities]);

  // --------------------------------------------------
  // DYNAMIC CATEGORIES
  // --------------------------------------------------

  const allCategories = [
    ...new Set([
      ...categories.filter((category) => category !== "All"),
      ...allCommunities.map((community) => community.category),
    ]),
  ];

  const categoryFilters = ["All", ...allCategories];

  // --------------------------------------------------
  // FILTER COMMUNITIES
  // --------------------------------------------------

  const searchTerm = search.toLowerCase().trim();

  const filteredCommunities = allCommunities.filter((community) => {
    const matchesSearch =
      community.name.toLowerCase().includes(searchTerm) ||
      community.description.toLowerCase().includes(searchTerm) ||
      community.category.toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "All" ||
      community.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // --------------------------------------------------
  // RESET FILTERS
  // --------------------------------------------------

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
  };

  return (
    <div className="min-h-screen bg-app-bg text-text">
     

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        {/* ==========================================
            DISCOVERY HERO
        ========================================== */}

        <section className="relative isolate mb-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-800 px-6 py-12 text-white shadow-xl shadow-indigo-900/10 sm:px-10 sm:py-16 lg:px-14 lg:py-20">

          {/* Decorative Background Elements */}

          <div className="pointer-events-none absolute inset-0 overflow-hidden">

            <div className="absolute -right-20 -top-32 h-80 w-80 animate-[heroFloat_10s_ease-in-out_infinite] rounded-full border-[45px] border-white/[0.06]" />

            <div className="absolute -bottom-40 -left-20 h-96 w-96 animate-[heroFloat_12s_ease-in-out_infinite_reverse] rounded-full border-[55px] border-white/[0.05]" />

            <div className="absolute right-1/4 top-10 h-40 w-40 animate-[heroGlow_6s_ease-in-out_infinite_alternate] rounded-full bg-purple-400/20 blur-3xl" />

            <div className="absolute bottom-0 right-1/3 h-48 w-48 animate-[heroGlow_8s_ease-in-out_infinite_alternate] rounded-full bg-blue-400/20 blur-3xl" />

            <div className="absolute right-12 top-12 hidden grid-cols-4 gap-3 opacity-20 sm:grid">
              {Array.from({ length: 16 }).map((_, index) => (
                <span
                  key={index}
                  className="h-1.5 w-1.5 rounded-full bg-white"
                />
              ))}
            </div>

          </div>

          {/* Hero Content */}

          <div className="relative z-10 mx-auto max-w-4xl text-center">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-white/90 shadow-sm backdrop-blur-md sm:text-sm">
              <Sparkles size={15} className="text-purple-200" />
              Discover Your Community
            </div>

            <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Find Your People.

              <span className="mt-2 block bg-gradient-to-r from-purple-200 via-pink-200 to-blue-200 bg-clip-text text-transparent">
                Find Your Circle.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-sm font-medium leading-7 text-white/75 sm:text-base sm:leading-8 lg:text-lg">
              Discover communities built around your passions, connect with
              like-minded people and turn shared interests into meaningful
              connections.
            </p>

            {/* Search Bar */}

            <div className="mx-auto mt-10 max-w-2xl">

              <div className="group relative flex items-center rounded-2xl border border-white/30 bg-white p-2 shadow-2xl shadow-black/15 transition-all duration-300 focus-within:border-white/60 focus-within:ring-4 focus-within:ring-white/20">

                <Search
                  size={22}
                  className="ml-3 shrink-0 text-gray-400 transition-colors group-focus-within:text-indigo-600"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search communities, interests..."
                  aria-label="Search communities"
                  className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm font-medium text-gray-800 outline-none placeholder:font-normal placeholder:text-gray-400 sm:text-base"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  >
                    <X size={18} />
                  </button>
                )}

                <div className="hidden items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 sm:flex">
                  <Compass size={17} />
                  Explore
                </div>

              </div>

              <p className="mt-4 text-xs font-medium tracking-wide text-white/65 sm:text-sm">
                Search by community name, category or interest.
              </p>

            </div>

          </div>
        </section>

        {/* ==========================================
            CATEGORY FILTERS
        ========================================== */}

        <section className="mb-14">

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Compass size={17} />

                <span className="text-xs font-bold uppercase tracking-[0.18em]">
                  Explore Interests
                </span>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                Browse by Category
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
                Find a space that matches what you love.
              </p>
            </div>

            {selectedCategory !== "All" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition-all duration-200 hover:border-primary/40 hover:bg-primary/10"
              >
                <X size={15} />
                Clear category
              </button>
            )}

          </div>

          {/* Category Pills */}

          <div className="flex flex-wrap gap-3">

            {categoryFilters.map((category) => {
              const isActive = selectedCategory === category;

              return (
                <button
                  type="button"
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "border-transparent bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-500/20"
                      : "border-border bg-surface text-muted shadow-sm hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary hover:shadow-md"
                  }`}
                >
                  {category}
                </button>
              );
            })}

          </div>
        </section>

        {/* ==========================================
            COMMUNITY RESULTS
        ========================================== */}

        <section>

          {/* Results Header */}

          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-500/20">
                <Users size={22} />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                  {search.trim()
                    ? "Search Results"
                    : selectedCategory === "All"
                      ? "Explore Communities"
                      : selectedCategory}
                </h2>

                <p className="mt-1.5 text-sm leading-5 text-muted">
                  {search.trim()
                    ? `Results matching "${search.trim()}"`
                    : "Discover spaces where you belong."}
                </p>
              </div>

            </div>

            {/* Results Count + Create Button */}

            <div className="flex flex-wrap items-center gap-3">

              <div className="flex w-fit items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold shadow-sm">
                <span className="text-lg font-extrabold text-primary">
                  {isLoading ? "—" : filteredCommunities.length}
                </span>

                <span className="text-muted">
                  of {isLoading ? "—" : allCommunities.length} communities
                </span>
              </div>

              <Link
                to="/communities/create"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Plus size={17} />
                Create Community
              </Link>

            </div>
          </div>

          {/* Community Cards */}

          {isLoading ? (
            <div
              className="rounded-3xl border border-border bg-surface px-6 py-20 text-center text-sm font-medium text-muted shadow-sm"
              role="status"
            >
              Loading communities...
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
              <p className="text-sm font-medium text-muted">{error}</p>

              <button
                type="button"
                onClick={() => void loadCommunities()}
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:-translate-y-0.5"
              >
                Try Again
              </button>
            </div>
          ) : filteredCommunities.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCommunities.map((community) => (
                <CommunityCard
                  key={community._id}
                  community={community}
                />
              ))}
            </div>
          ) : (

            /* Empty Search State */

            <div className="relative isolate overflow-hidden rounded-3xl border border-border bg-surface px-6 py-20 text-center shadow-sm sm:py-24">

              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />

              <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-indigo-500/5 blur-3xl" />

              <div className="relative z-10 mx-auto max-w-lg">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600/10 to-indigo-600/10 text-primary ring-1 ring-primary/10">
                  <Search size={34} />
                </div>

                <h3 className="mt-7 text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                  No communities found
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
                  We couldn't find any communities matching your search.
                  Try different keywords or explore another category to
                  discover something new.
                </p>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-app-bg px-6 py-3.5 text-sm font-semibold text-text transition hover:border-primary/40 hover:text-primary"
                  >
                    <Compass size={17} />
                    Explore All
                  </button>

                  <Link
                    to="/communities/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <Plus size={17} />
                    Create Community
                  </Link>

                </div>

              </div>
            </div>

          )}

        </section>

        {/* ==========================================
            BOTTOM DISCOVERY BANNER
        ========================================== */}

        <section className="group relative isolate mt-16 overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-sm transition-all duration-300 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 sm:p-10">

          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl transition-transform duration-700 group-hover:scale-125" />

          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-indigo-500/5 blur-3xl" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">

            <div className="flex items-start gap-4">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
                <Sparkles size={24} />
              </div>

              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-text sm:text-2xl">
                  Your next favorite community is waiting.
                </h3>

                <p className="mt-2 max-w-xl text-sm leading-7 text-muted sm:text-base">
                  Explore different interests, meet new people and become
                  part of something meaningful.
                </p>
              </div>

            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-app-bg px-5 py-3.5 text-sm font-semibold text-text transition hover:border-primary/40 hover:text-primary"
              >
                <Globe2 size={17} />
                Explore Everything
              </button>

              <Link
                to="/communities/create"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/30"
              >
                Create Community
                <ArrowRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

            </div>

          </div>
        </section>

      </main>
    </div>
  );
}

export default Explore;