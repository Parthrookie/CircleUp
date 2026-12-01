import {
  Link,
  Route,
  Routes,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import { ArrowRight, Users, Sparkles } from "lucide-react";

import Navigation from "./components/layout/Navigation";

import CommunityCard from "./components/ui/CommunityCard";

import { useCommunities } from "./context/CommunityContext";

import { useEffect, useState } from "react";
import { getCommunities } from "./services/communityService";
import type { Community } from "./types/community";

import CommunityDetails from "./pages/communities/CommunityDetails";
import Explore from "./pages/communities/Explore";
import MyCommunities from "./pages/communities/MyCommunities";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";

import Profile from "./pages/profile/Profile";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import PostDetails from "./pages/posts/PostDetails";
import HomeFeed from "./components/ui/HomeFeed";

import CreateCommunity from "./pages/communities/CreateCommunity";
import ResetPassword from "./pages/auth/ResetPassword";

import PostMediaViewer from "./pages/posts/PostMediaViewer";

// Shared layout - Navigation stays mounted across child routes
function AppLayout() {
  return (
    <>
      <Navigation />
      <Outlet />
    </>
  );
}

// Home Page
// Home Page
function Home() {
  const { joinedCommunities } = useCommunities();

  const [allCommunities, setAllCommunities] = useState<Community[]>([]);
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [isLoadingCommunities, setIsLoadingCommunities] = useState(true);

  // Fetch communities from MongoDB
  useEffect(() => {
    let isActive = true;

    const fetchCommunities = async () => {
      setIsLoadingCommunities(true);

      try {
        const [allResponse, myResponse] = await Promise.all([
          getCommunities(),
          getCommunities({ mine: true }),
        ]);

        if (!isActive) return;

        setAllCommunities(allResponse.communities);
        setMyCommunities(myResponse.communities);
      } catch (error) {
        console.error("Failed to load Home communities:", error);
      } finally {
        if (isActive) {
          setIsLoadingCommunities(false);
        }
      }
    };

    fetchCommunities();

    return () => {
      isActive = false;
    };
  }, []);

  // Combine available and joined communities.
  // This also ensures joined private communities can appear.
  const availableCommunities = [
    ...myCommunities,
    ...allCommunities.filter(
      (community) =>
        !myCommunities.some(
          (mine) => mine._id === community._id,
        ),
    ),
  ];

  // Communities the user has joined
  const joinedCommunityList = availableCommunities.filter(
    (community) => joinedCommunities.includes(community._id),
  );

  // Communities the user has not joined
  const recommendedCommunities = allCommunities.filter(
    (community) => !joinedCommunities.includes(community._id),
  );

  return (
    <div className="min-h-screen bg-app-bg text-text">
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-5 pt-8 pb-4 sm:pt-10">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-indigo-700 to-indigo-900 px-6 py-12 shadow-xl shadow-indigo-950/10 sm:px-10 sm:py-16">
            {/* Animated Background */}
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 animate-[heroFloat_8s_ease-in-out_infinite] rounded-full border-[35px] border-white/5" />

            <div className="pointer-events-none absolute -bottom-32 right-1/4 h-64 w-64 animate-[heroGlow_6s_ease-in-out_infinite_alternate] rounded-full bg-violet-400/20 blur-3xl" />

            <div className="pointer-events-none absolute left-10 top-10 h-24 w-24 animate-pulse rounded-full bg-white/5 blur-xl" />

            <div className="pointer-events-none absolute -left-20 bottom-0 h-48 w-48 animate-[heroFloat_10s_ease-in-out_infinite_reverse] rounded-full bg-indigo-400/10 blur-3xl" />

            {/* Hero Content */}
            <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
              <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Find Your People.
                <br />
                <span className="bg-gradient-to-r from-violet-200 via-pink-200 to-indigo-200 bg-clip-text text-transparent">
                  Share What You Love.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-indigo-100 sm:text-lg">
                Great conversations start with shared interests. Discover your
                communities, exchange ideas, and build connections that feel
                like your own.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
                >
                  Explore Communities
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/20"
                >
                  <Users size={17} />
                  View Profile
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Main Feed */}
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1fr_320px]">
          {/* Left Column */}
          <div className="min-w-0 space-y-12">
            <HomeFeed />
          </div>

          {/* Right Sidebar */}
         <aside className="space-y-8 lg:sticky lg:top-24 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Joined Communities */}
            <section className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Your Communities</h2>

                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {joinedCommunityList.length}
                </span>
              </div>

              {isLoadingCommunities ? (
                <p className="mt-4 text-sm text-muted">
                  Loading your communities...
                </p>
              ) : joinedCommunityList.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {joinedCommunityList.map((community) => (
                    <Link
                      key={community._id}
                      to={`/community/${community._id}`}
                      className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-app-bg"
                    >
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${community.color}`}
                      >
                        {community.icon}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">
                          {community.name}
                        </h3>

                        <p className="text-xs text-muted">
                          {community.members.length} members
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  You haven't joined any communities yet. Explore and find your
                  people!
                </p>
              )}

              <Link
                to="/my-communities"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-semibold text-primary transition hover:border-primary"
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </section>

            {/* Recommended Communities */}
            <section>
              <div className="mb-5">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-primary">
                  <Sparkles size={16} />
                  Suggestions
                </div>

                <h2 className="mt-2 text-xl font-bold">
                  Communities for You
                </h2>
              </div>

              {isLoadingCommunities ? (
                <p className="text-sm text-muted">
                  Loading suggestions...
                </p>
              ) : recommendedCommunities.length > 0 ? (
                <div className="space-y-4">
                  {recommendedCommunities
                    .slice(0, 4)
                    .map((community) => (
                      <CommunityCard
                        key={community._id}
                        community={community}
                      />
                    ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  No new communities to recommend right now.
                </p>
              )}

              <Link
                to="/explore"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-primary/10 py-3 text-sm font-semibold text-primary transition hover:bg-primary/20"
              >
                Explore All Communities
                <ArrowRight size={16} />
              </Link>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app-bg text-text">
      <h1 className="text-3xl font-bold">{title}</h1>

      <Link to="/" className="mt-4 text-primary hover:underline">
        Back to Home
      </Link>
    </div>
  );
}

// Routes accessible only to authenticated users
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-bg">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

// Routes accessible only to guests
function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-bg">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <Routes>
      {/* Routes sharing one persistent Navigation */}
      <Route element={<AppLayout />}>
        {/* Public route */}
        <Route path="/explore" element={<Explore />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />

          <Route path="/communities/create" element={<CreateCommunity />} />

          <Route
            path="/communities"
            element={<PlaceholderPage title="Communities" />}
          />

          <Route path="/profile" element={<Profile />} />

          <Route path="/community/:id" element={<CommunityDetails />} />

          <Route path="/my-communities" element={<MyCommunities />} />

          <Route path="/post/:id" element={<PostDetails />} />
        </Route>
      </Route>

      {/* Guest-only routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      {/* Other public routes */}
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/terms" element={<Terms />} />

      <Route path="/privacy" element={<Privacy />} />

      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Full-screen media viewer */}
      <Route path="/post/:id/media/:index" element={<PostMediaViewer />} />

      {/* 404 route */}
      <Route
        path="*"
        element={<PlaceholderPage title="404 - Page Not Found" />}
      />
    </Routes>
  );
}

export default App;
