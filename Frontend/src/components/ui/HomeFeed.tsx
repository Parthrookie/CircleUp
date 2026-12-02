import { useCallback, useEffect, useRef, useState } from "react";

import {
  Sparkles,
  Users,
  TrendingUp,
  Compass,
  Loader2,
  RefreshCw,
} from "lucide-react";

import PostSkeleton from "./PostSkeleton";
import PostCard from "./PostCard";

import type { ApiPost } from "../../types/post";
import type { ApiComment } from "../../types/comment";
import { toast } from "sonner";

import {
  getFeedPosts,
  type FeedTab,
} from "../../services/postService";

import { getPostComments } from "../../services/commentService";

import { usePostComments } from "../../hooks/Comment/usePostComments";

const POSTS_PER_PAGE = 5;

function HomeFeed() {
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");

  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [commentsByPost, setCommentsByPost] = useState<
    Record<string, ApiComment[]>
  >({});

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [refreshKey, setRefreshKey] = useState(0);

  const observerTarget = useRef<HTMLDivElement | null>(null);

  const loadingMoreRef = useRef(false);
  const requestIdRef = useRef(0);

  const feedSeedRef = useRef(
  `${Date.now()}-${Math.random().toString(36).slice(2)}`,
);

  const loadedCommentPostIds = useRef<Set<string>>(new Set());

  // =====================================
  // COMMENT STATE HELPERS
  // =====================================

  const getPost = useCallback(
    (postId: string) =>
      posts.find((post) => post._id === postId),
    [posts],
  );

  const updateComments = useCallback(
    (
      postId: string,
      updater: (previous: ApiComment[]) => ApiComment[],
    ) => {
      setCommentsByPost((previous) => ({
        ...previous,
        [postId]: updater(previous[postId] || []),
      }));
    },
    [],
  );

  const updateCommentCount = useCallback(
    (postId: string, difference: number) => {
      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId
            ? {
                ...post,
                commentCount: Math.max(
                  0,
                  (post.commentCount ?? 0) + difference,
                ),
              }
            : post,
        ),
      );
    },
    [],
  );

  const {
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    handleToggleCommentLike,
  } = usePostComments({
    getPost,
    updateComments,
    updateCommentCount,
  });

  // =====================================
  // FETCH FEED
  // =====================================

  const fetchFeed = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setIsLoadingMore(false);
    loadingMoreRef.current = false;

    setPosts([]);
    setCommentsByPost({});
    loadedCommentPostIds.current.clear();

    setCurrentPage(1);
    setTotalPages(1);

    try {
      // Generate a new shuffle seed for each fresh For You feed.
if (activeTab === "for-you") {
  feedSeedRef.current =
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const response = await getFeedPosts(
  1,
  POSTS_PER_PAGE,
  activeTab,
  activeTab === "for-you" ? feedSeedRef.current : undefined,
);

      // Ignore outdated requests
      if (requestId !== requestIdRef.current) return;

      setPosts(response.posts);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;

      console.error("Unable to load feed:", error);

     toast.error(
  error instanceof Error
    ? error.message
    : "Unable to load feed. Please try again.",
);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [activeTab]);

  // Fetch when the tab changes or the user refreshes
  useEffect(() => {
    fetchFeed();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchFeed, refreshKey]);

  // =====================================
  // LOAD MORE POSTS
  // =====================================

  const loadMorePosts = useCallback(async () => {
  if (
    loadingMoreRef.current ||
    isLoading ||
    isRefreshing ||
    currentPage >= totalPages
  ) {
    return;
  }

  // Track which feed this request belongs to
  const requestId = requestIdRef.current;

  loadingMoreRef.current = true;
  setIsLoadingMore(true);

  try {
    const nextPage = currentPage + 1;

    const response = await getFeedPosts(
  nextPage,
  POSTS_PER_PAGE,
  activeTab,
  activeTab === "for-you" ? feedSeedRef.current : undefined,
);

    // Ignore responses belonging to an outdated feed
    if (requestId !== requestIdRef.current) return;

    // Prevent adding duplicate posts
    setPosts((previous) => {
      const existingIds = new Set(
        previous.map((post) => post._id),
      );

      const newPosts = response.posts.filter(
        (post) => !existingIds.has(post._id),
      );

      return [...previous, ...newPosts];
    });

    setCurrentPage(response.page);
    setTotalPages(response.totalPages);
  } catch (error) {
    if (requestId === requestIdRef.current) {
      console.error("Unable to load more posts:", error);
    }
  } finally {
    // Don't let an outdated request affect the current feed
    if (requestId === requestIdRef.current) {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }
}, [
  activeTab,
  currentPage,
  totalPages,
  isLoading,
  isRefreshing,
]);

  // =====================================
  // INFINITE SCROLL
  // =====================================

  useEffect(() => {
    const target = observerTarget.current;

    if (
      !target ||
      isLoading ||
      isRefreshing ||
      isLoadingMore ||
      currentPage >= totalPages
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMorePosts();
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
  }, [
    loadMorePosts,
    isLoading,
    isRefreshing,
    isLoadingMore,
    currentPage,
    totalPages,
  ]);

  // =====================================
  // LOAD COMMENTS FOR FEED POSTS
  // =====================================

  useEffect(() => {
    const loadComments = async () => {
      const unloadedPosts = posts.filter(
        (post) =>
          !loadedCommentPostIds.current.has(post._id),
      );

      if (unloadedPosts.length === 0) return;

      // Mark them immediately to prevent duplicate requests
      unloadedPosts.forEach((post) => {
        loadedCommentPostIds.current.add(post._id);
      });

      await Promise.all(
        unloadedPosts.map(async (post) => {
          try {
            const response = await getPostComments(post._id);

            setCommentsByPost((previous) => ({
              ...previous,
              [post._id]: response.comments,
            }));
          } catch (error) {
            console.error(
              `Unable to load comments for post ${post._id}:`,
              error,
            );

            // Allow another attempt if the request failed
            loadedCommentPostIds.current.delete(post._id);
          }
        }),
      );
    };

    loadComments();
  }, [posts]);

  // =====================================
  // REFRESH
  // =====================================

  const handleRefresh = () => {
    if (isRefreshing || isLoading) return;

    setIsRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  };

  // =====================================
  // PULL TO REFRESH
  // =====================================

  const touchStartY = useRef(0);
  const touchCurrentY = useRef(0);
  const isPulling = useRef(false);

  const [pullDistance, setPullDistance] = useState(0);

  const PULL_THRESHOLD = 80;
  const MAX_PULL_DISTANCE = 120;

  const handleTouchStart = (
    e: React.TouchEvent<HTMLDivElement>,
  ) => {
    if (window.scrollY > 0 || isRefreshing || isLoading) return;

    touchStartY.current = e.touches[0].clientY;
    touchCurrentY.current = e.touches[0].clientY;

    isPulling.current = true;
  };

  const handleTouchMove = (
    e: React.TouchEvent<HTMLDivElement>,
  ) => {
    if (!isPulling.current || isRefreshing) return;

    touchCurrentY.current = e.touches[0].clientY;

    const distance =
      touchCurrentY.current - touchStartY.current;

    if (distance > 0 && window.scrollY <= 0) {
      setPullDistance(
        Math.min(distance * 0.5, MAX_PULL_DISTANCE),
      );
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

  // =====================================
  // FEED TABS
  // =====================================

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

  // =====================================
  // RENDER
  // =====================================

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
          style={{
            height: isRefreshing ? 48 : pullDistance,
          }}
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
          disabled={isRefreshing || isLoading}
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
                  className={
                    isActive ? "text-white" : "transition-colors"
                  }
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
          {activeTab === "for-you" &&
            "Recommended based on your interests"}

          {activeTab === "following" &&
            "Posts from your joined communities"}

          {activeTab === "trending" &&
            "Popular discussions across CircleUp"}

          {activeTab === "discover" &&
            "Explore posts from new communities"}
        </p>

        <span className="text-xs text-muted">
          Showing {posts.length}
        </span>
      </div>

      {/* Initial Loading */}

      {isLoading ? (
        <div className="space-y-5">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : posts.length > 0 ? (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              comments={commentsByPost[post._id] || []}
              onAddComment={handleAddComment}
              onEditComment={(commentId, content) =>
                handleEditComment(
                  commentId,
                  content,
                  post._id,
                )
              }
              onDeleteComment={(commentId) =>
                handleDeleteComment(
                  commentId,
                  post._id,
                )
              }
              onToggleCommentLike={(commentId, isLiked) =>
                handleToggleCommentLike(
                  commentId,
                  post._id,
                  isLiked,
                )
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles size={26} />
          </div>

          <h3 className="mt-5 text-lg font-bold">
            Nothing to show yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {activeTab === "following"
              ? "Join some communities to see their latest posts here."
              : "Explore communities and check back when new discussions are available."}
          </p>
        </div>
      )}

      {/* Infinite Scroll Trigger */}

      {!isLoading && currentPage < totalPages && (
        <div className="mt-5">
          {isLoadingMore && (
            <div className="space-y-5">
              <PostSkeleton />
              <PostSkeleton />

              <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted">
                <Loader2
                  size={18}
                  className="animate-spin text-primary"
                />

                Loading more posts...
              </div>
            </div>
          )}

          <div
            ref={observerTarget}
            className="h-4"
          />
        </div>
      )}

      {/* End of Feed */}

      {!isLoading &&
        posts.length > 0 &&
        currentPage >= totalPages && (
          <div className="py-10 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles size={20} />
            </div>

            <p className="text-sm font-semibold">
              You've reached the end!
            </p>

            <p className="mt-1 text-xs text-muted">
              You've seen all available posts in this feed.
            </p>
          </div>
        )}
    </section>
  );
}

export default HomeFeed;