import { useEffect, useMemo, useRef, useState } from "react";

import {
  Sparkles,
  Users,
  TrendingUp,
  Compass,
  Loader2,
  RefreshCw,
} from "lucide-react";

import PostSkeleton from "./PostSkeleton";

import type { Post } from "../../data/posts";
import type { Comment } from "../../types/comment";

import PostCard from "./PostCard";

import { rankPosts, diversifyFeed } from "../../utils/recommendations";

type FeedTab = "for-you" | "following" | "trending" | "discover";

interface HomeFeedProps {
  posts: Post[];
  joinedCommunityIds: number[];
  commentsByCommunity: Record<number, Comment[]>;
  onAddComment: (postId: number, content: string) => void;
}

const POSTS_PER_PAGE = 5;

function HomeFeed({
  posts,
  joinedCommunityIds,
  commentsByCommunity,
  onAddComment,
}: HomeFeedProps) {
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [newPostsCount, setNewPostsCount] = useState(0);

  const knownPostIds = useRef<Set<number> | null>(null);

  const observerTarget = useRef<HTMLDivElement | null>(null);

  const touchStartY = useRef(0);
const touchCurrentY = useRef(0);
const isPulling = useRef(false);

const [pullDistance, setPullDistance] = useState(0);

const PULL_THRESHOLD = 80;
const MAX_PULL_DISTANCE = 120;

  const handleRefresh = () => {
    if (isRefreshing) return;

    setIsRefreshing(true);

    window.setTimeout(() => {
      setRefreshKey((previous) => previous + 1);
      setVisibleCount(POSTS_PER_PAGE);
      setNewPostsCount(0);
      setIsLoading(false);
      setIsRefreshing(false);

      knownPostIds.current = new Set(posts.map((post) => post.id));
    }, 700);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
  // Only start pulling when the page is already at the top
  if (window.scrollY > 0 || isRefreshing) return;

  touchStartY.current = e.touches[0].clientY;
  touchCurrentY.current = e.touches[0].clientY;
  isPulling.current = true;
};

const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
  if (!isPulling.current || isRefreshing) return;

  touchCurrentY.current = e.touches[0].clientY;

  const distance = touchCurrentY.current - touchStartY.current;

  if (distance > 0 && window.scrollY <= 0) {
    setPullDistance(Math.min(distance * 0.5, MAX_PULL_DISTANCE));
  } else {
    setPullDistance(0);
  }
};

const handleTouchEnd = () => {
  if (!isPulling.current) return;

  isPulling.current = false;

  if (pullDistance >= PULL_THRESHOLD * 0.5) {
    handleRefresh();
  }

  setPullDistance(0);
};

  const feedTabs = [
    {
      id: "for-you" as FeedTab,
      label: "For You",
      icon: Sparkles,
    },
    {
      id: "following" as FeedTab,
      label: "Following",
      icon: Users,
    },
    {
      id: "trending" as FeedTab,
      label: "Trending",
      icon: TrendingUp,
    },
    {
      id: "discover" as FeedTab,
      label: "Discover",
      icon: Compass,
    },
  ];

  // Rank and diversify recommended posts
  const rankedPosts = useMemo(() => {
    const ranked = rankPosts(posts, joinedCommunityIds);

    return diversifyFeed(ranked);
  }, [posts, joinedCommunityIds, refreshKey]);

  // Get posts according to the selected tab
  const displayedPosts = useMemo(() => {
    switch (activeTab) {
      case "for-you":
        return rankedPosts.map((item) => item.post);

      case "following":
        return posts.filter((post) =>
          joinedCommunityIds.includes(post.communityId),
        );

      case "trending":
        return [...posts].sort((a, b) => {
          const scoreA = a.likes + a.comments * 2;
          const scoreB = b.likes + b.comments * 2;

          return scoreB - scoreA;
        });

      case "discover":
        return posts.filter(
          (post) => !joinedCommunityIds.includes(post.communityId),
        );

      default:
        return [];
    }
  }, [activeTab, posts, joinedCommunityIds, rankedPosts]);

  // Reset pagination when changing tabs or when posts change
  useEffect(() => {
    setVisibleCount(POSTS_PER_PAGE);
    setIsLoading(false);
  }, [activeTab]);

  const hasMorePosts = visibleCount < displayedPosts.length;

  const visiblePosts = displayedPosts.slice(0, visibleCount);

  // Automatically load more posts when the user reaches the bottom
  // Automatically load more posts when the user reaches the bottom
  useEffect(() => {
    const target = observerTarget.current;

    if (!target || !hasMorePosts || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsLoading(true);

          window.setTimeout(() => {
            setVisibleCount((previous) =>
              Math.min(previous + POSTS_PER_PAGE, displayedPosts.length),
            );

            setIsLoading(false);
          }, 400);
        }
      },
      {
        root: null,
        rootMargin: "200px",
        threshold: 0,
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMorePosts, isLoading, displayedPosts.length]);

  // Detect newly added posts
  useEffect(() => {
    const currentPostIds = new Set(posts.map((post) => post.id));

    // Store initial posts without showing a notification
    if (knownPostIds.current === null) {
      knownPostIds.current = currentPostIds;
      return;
    }

    const newPosts = posts.filter(
      (post) => !knownPostIds.current?.has(post.id),
    );

    if (newPosts.length > 0) {
      setNewPostsCount((previous) => previous + newPosts.length);
    }

    knownPostIds.current = currentPostIds;
  }, [posts]);
return (
  <section
    className="min-w-0"
    onTouchStart={handleTouchStart}
    onTouchMove={handleTouchMove}
    onTouchEnd={handleTouchEnd}
    onTouchCancel={handleTouchEnd}
  >
    {/* Pull-to-refresh indicator */}
    {(pullDistance > 0 || isRefreshing) && (
      <div
        className="flex items-center justify-center overflow-hidden transition-all duration-200"
        style={{ height: isRefreshing ? 48 : pullDistance }}
      >
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <RefreshCw
            size={18}
            className={isRefreshing ? "animate-spin" : ""}
          />

          {isRefreshing
            ? "Refreshing feed..."
            : pullDistance >= PULL_THRESHOLD * 0.5
              ? "Release to refresh"
              : "Pull down to refresh"}
        </div>
      </div>
    )}
      
     {/* Feed Heading */}
<div className="mb-6 flex items-center justify-between gap-4">
  <div>
    <h2 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
      Your Feed
    </h2>

    <p className="mt-1.5 text-sm text-muted">
      Discover conversations and communities that interest you.
    </p>
  </div>

  <button
    onClick={handleRefresh}
    disabled={isRefreshing}
    className="flex shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text shadow-sm transition-all duration-200 hover:border-primary/40 hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
  >
    <RefreshCw
      size={16}
      className={isRefreshing ? "animate-spin" : ""}
    />

    <span className="hidden sm:inline">
      {isRefreshing ? "Refreshing" : "Refresh"}
    </span>
  </button>
</div>

      {/* Feed Tabs */}
      {/* Feed Tabs */}
<div className="mb-6 overflow-x-auto border-b border-border">
  <div className="flex min-w-max gap-2 pb-3">
    {feedTabs.map((tab) => {
      const Icon = tab.icon;
      const isActive = activeTab === tab.id;

      return (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`group relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
            isActive
              ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-500/20"
              : "bg-surface text-muted hover:bg-primary/10 hover:text-primary"
          }`}
        >
          <Icon
            size={17}
            className={isActive ? "text-white" : "transition-colors"}
          />

          {tab.label}
        </button>
      );
    })}
  </div>
</div>

      {/* Feed Description */}
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-medium text-muted">
          {activeTab === "for-you" && "Recommended based on your interests"}

          {activeTab === "following" && "Posts from your joined communities"}

          {activeTab === "trending" && "Popular discussions across CircleUp"}

          {activeTab === "discover" && "Explore posts from new communities"}
        </p>

        <span className="text-xs text-muted">
          Showing {visiblePosts.length} of {displayedPosts.length}
        </span>
      </div>

      {/* New Posts Indicator */}
      {newPostsCount > 0 && (
        <div className="mb-5 flex justify-center">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:scale-105 hover:shadow-xl disabled:opacity-60"
          >
            <Sparkles size={16} />

            {isRefreshing
              ? "Refreshing feed..."
              : `${newPostsCount} new ${
                  newPostsCount === 1 ? "post" : "posts"
                } available · View`}
          </button>
        </div>
      )}

      {/* Posts */}
      {visiblePosts.length > 0 ? (
        <div className="space-y-5">
          {visiblePosts.map((post) => (
            <PostCard
              key={`${post.communityId}-${post.id}`}
              post={post}
              comments={(commentsByCommunity[post.communityId] || []).filter(
                (comment) => comment.postId === post.id,
              )}
              onAddComment={onAddComment}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles size={26} />
          </div>

          <h3 className="mt-5 text-lg font-bold">Nothing to show yet</h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {activeTab === "following"
              ? "Join some communities to see their latest posts here."
              : "Explore communities and check back when new discussions are available."}
          </p>
        </div>
      )}

      {/* Infinite Scroll Trigger */}
      {/* Infinite Scroll Trigger */}
      {hasMorePosts && (
        <div className="mt-5">
          {isLoading && (
            <div className="space-y-5">
              <PostSkeleton />
              <PostSkeleton />

              <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted">
                <Loader2 size={18} className="animate-spin text-primary" />
                Loading more posts...
              </div>
            </div>
          )}

          <div ref={observerTarget} className="h-4" />
        </div>
      )}

      {/* End of Feed */}
      {displayedPosts.length > 0 && !hasMorePosts && (
        <div className="py-10 text-center">
          <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Sparkles size={20} />
          </div>

          <p className="text-sm font-semibold">You've reached the end!</p>

          <p className="mt-1 text-xs text-muted">
            You've seen all available posts in this feed.
          </p>
        </div>
      )}
    </section>
  );
}

export default HomeFeed;
