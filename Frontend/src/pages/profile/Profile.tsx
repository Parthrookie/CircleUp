import { useEffect, useRef, useState } from "react";
import type { Post } from "../../data/posts";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import {
  Orbit,
  MapPin,
  CalendarDays,
  Edit3,
  Users,
  MessageSquare,
  Heart,
  Camera,
  Code2,
  Palette,
  Gamepad2,
  Music,
  BookOpen,
  Plus,
  X,
  Check,
  Trash2,
  Save,
  ArrowRight,
  Sparkles,
  Bookmark,
  Clock,
  FileText,
  MessageCircle,
} from "lucide-react";

import Navigation from "../../components/layout/Navigation";

import { useCommunities } from "../../context/CommunityContext";
import { posts } from "../../data/posts";
import {
  getActivities,
  getSavedPosts,
  toggleSavedPost,
} from "../../utils/activity";

import { getCommunities } from "../../services/communityService";
import type { Community } from "../../types/community";
import type { Activity } from "../../utils/activity";

const API_URL = import.meta.env.VITE_API_URL;

const availableInterests = [
  { name: "Technology", icon: Code2 },
  { name: "Art & Design", icon: Palette },
  { name: "Gaming", icon: Gamepad2 },
  { name: "Music", icon: Music },
  { name: "Books", icon: BookOpen },
];

interface ProfileData {
  name: string;
  username: string;
  bio: string;
  location: string;
  joinedDate: string;
  avatar: string;
  avatarImage: string;
  coverImage: string;
  posts: number;
  followers: number;
  following: number;
  interests: string[];
}

const defaultProfile: ProfileData = {
  name: "Alex Morgan",
  username: "@alexmorgan",
  bio: "Developer, creative thinker and lifelong learner. Always exploring new ideas and connecting with amazing people.",
  location: "Ahmedabad, India",
  joinedDate: "January 2026",
  avatar: "AM",
  avatarImage: "",
  coverImage: "",
  posts: 24,
  followers: 128,
  following: 86,
  interests: ["Technology", "Art & Design", "Gaming", "Music", "Books"],
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut" as const,
    },
  },
};

function getUserPosts(authorName: string): Post[] {
  const userPosts: Post[] = [];

  const storageKeys = Object.keys(localStorage).filter((key) =>
    key.startsWith("circleUpPosts-"),
  );

  for (const key of storageKeys) {
    try {
      const savedPosts = JSON.parse(
        localStorage.getItem(key) || "[]",
      ) as Post[];

      const matchingPosts = savedPosts.filter(
        (post) => post.author === authorName,
      );

      userPosts.push(...matchingPosts);
    } catch {
      continue;
    }
  }

  return userPosts.reverse();
}

function getAllPosts(): Post[] {
  const allPosts = [...posts];
  const storageKeys = Object.keys(localStorage).filter((key) =>
    key.startsWith("circleUpPosts-"),
  );

  for (const key of storageKeys) {
    try {
      const savedPosts = JSON.parse(
        localStorage.getItem(key) || "[]",
      ) as Post[];

      allPosts.push(...savedPosts);
    } catch {
      continue;
    }
  }

  // Remove duplicate post IDs.
  return Array.from(new Map(allPosts.map((post) => [post.id, post])).values());
}

function formatActivityTime(date: string): string {
  const timestamp = new Date(date).getTime();
  const difference = Date.now() - timestamp;

  if (Number.isNaN(timestamp)) return "Recently";

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString();
}

function Profile() {
  const [activeTab, setActiveTab] = useState("Posts");

  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [imageAction, setImageAction] = useState<"avatar" | "cover" | null>(
    null,
  );

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsProfileLoading(true);
        setProfileError("");

        const response = await fetch(`${API_URL}/profile`, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        const serverProfile = data.profile;

        const updatedProfile = {
          name: serverProfile.name,
          username: serverProfile.username,
          bio: serverProfile.bio,
          location: serverProfile.location,
          joinedDate: serverProfile.createdAt
            ? new Date(serverProfile.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })
            : defaultProfile.joinedDate,
          avatar: serverProfile.name
            .split(" ")
            .map((word: string) => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
          avatarImage: serverProfile.avatarImage || "",
          coverImage: serverProfile.coverImage || "",
          interests: serverProfile.interests || [],
        };

        setProfile((prev) => ({
          ...prev,
          ...updatedProfile,
        }));

        setFormData((prev) => ({
          ...prev,
          ...updatedProfile,
        }));
      } catch (error) {
        setProfileError(
          error instanceof Error ? error.message : "Unable to load profile.",
        );
      } finally {
        setIsProfileLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const [myPosts, setMyPosts] = useState<Post[]>(() =>
    getUserPosts(profile.name),
  );

  const [isEditing, setIsEditing] = useState(false);
  const [showInterestEditor, setShowInterestEditor] = useState(false);

  const [formData, setFormData] = useState(profile);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const { joinedCommunities: joinedCommunityIds } = useCommunities();

  const [allCommunities, setAllCommunities] = useState<Community[]>([]);

  useEffect(() => {
    let isMounted = true;

    const fetchCommunities = async () => {
      try {
        const response = await getCommunities();

        if (isMounted) {
          setAllCommunities(response.communities);
        }
      } catch (error) {
        console.error("Failed to load communities:", error);
      }
    };

    fetchCommunities();

    return () => {
      isMounted = false;
    };
  }, []);

  const joinedCommunities = allCommunities.filter((community) =>
    joinedCommunityIds.includes(community._id),
  );

  const communityPreview = joinedCommunities.slice(0, 3);

  const tabs = ["Posts", "Saved", "Communities", "Activity"];

  const [savedPostIds, setSavedPostIds] = useState<number[]>(() =>
    getSavedPosts(),
  );

  const [activities, setActivities] = useState<Activity[]>(() =>
    getActivities(),
  );

  const [allPosts, setAllPosts] = useState<Post[]>(() => getAllPosts());

  useEffect(() => {
    setMyPosts(getUserPosts(profile.name));
  }, [profile.name, activeTab]);

  useEffect(() => {
    const updateSavedPosts = () => {
      setSavedPostIds(getSavedPosts());
      setAllPosts(getAllPosts());
    };

    const updateActivities = () => {
      setActivities(getActivities());
    };

    window.addEventListener("circleUpSavedPostsUpdated", updateSavedPosts);

    window.addEventListener("circleUpActivityUpdated", updateActivities);

    window.addEventListener("storage", updateSavedPosts);

    return () => {
      window.removeEventListener("circleUpSavedPostsUpdated", updateSavedPosts);

      window.removeEventListener("circleUpActivityUpdated", updateActivities);

      window.removeEventListener("storage", updateSavedPosts);
    };
  }, []);

  // Update profile form
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save profile
  // Save profile
  // Save profile details
  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);

      const response = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          username: formData.username,
          bio: formData.bio,
          location: formData.location,
          interests: formData.interests,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      const serverProfile = data.profile;

      const updatedProfile = {
        ...formData,
        name: serverProfile.name,
        username: serverProfile.username,
        bio: serverProfile.bio,
        location: serverProfile.location,
        avatar: serverProfile.name
          .split(" ")
          .map((word: string) => word[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),
        avatarImage: serverProfile.avatarImage || "",
        coverImage: serverProfile.coverImage || "",
        interests: serverProfile.interests || [],
      };

      setProfile((prev) => ({
        ...prev,
        ...updatedProfile,
      }));

      setFormData((prev) => ({
        ...prev,
        ...updatedProfile,
      }));

      setIsEditing(false);
      setShowInterestEditor(false);

      alert("Profile updated successfully!");
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Unable to update profile.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle interests
  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest],
    }));
  };

  // Upload avatar or cover image to Cloudinary
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "avatarImage" | "coverImage",
  ) => {
    const input = e.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    const imageType = type === "avatarImage" ? "avatar" : "cover";

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPEG, PNG and WebP images are allowed.");
      input.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2 MB.");
      input.value = "";
      return;
    }

    try {
      setImageAction(imageType);

      const uploadData = new FormData();
      uploadData.append("image", file);

      const response = await fetch(`${API_URL}/profile/images/${imageType}`, {
        method: "POST",
        credentials: "include",
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      const imageUrl = data.image?.url;

      if (!imageUrl) {
        throw new Error("Image URL was not returned by the server.");
      }

      setProfile((prev) => ({
        ...prev,
        [type]: imageUrl,
      }));

      setFormData((prev) => ({
        ...prev,
        [type]: imageUrl,
      }));

      window.dispatchEvent(new Event("circleUpProfileUpdated"));

      alert(
        imageType === "avatar"
          ? "Profile picture updated successfully!"
          : "Cover image updated successfully!",
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to upload image.");
    } finally {
      setImageAction(null);
      input.value = "";
    }
  };

  // Remove avatar or cover image from Cloudinary
  const removeProfileImage = async (type: "avatarImage" | "coverImage") => {
    const imageType = type === "avatarImage" ? "avatar" : "cover";

    try {
      setImageAction(imageType);

      const response = await fetch(`${API_URL}/profile/images/${imageType}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image removal failed.");
      }

      setProfile((prev) => ({
        ...prev,
        [type]: "",
      }));

      setFormData((prev) => ({
        ...prev,
        [type]: "",
      }));

      window.dispatchEvent(new Event("circleUpProfileUpdated"));

      alert(
        imageType === "avatar"
          ? "Profile picture removed successfully!"
          : "Cover image removed successfully!",
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to remove image.");
    } finally {
      setImageAction(null);
    }
  };

  // Remove profile picture
  const removeAvatar = () => {
    removeProfileImage("avatarImage");
  };

  // Remove cover image
  const removeCover = () => {
    removeProfileImage("coverImage");
  };

  const openEditor = () => {
    setFormData(profile);
    setIsEditing(true);
  };

  const closeEditor = () => {
    setFormData(profile);
    setIsEditing(false);
    setShowInterestEditor(false);
  };

  const savedPosts = allPosts.filter((post) => savedPostIds.includes(post.id));

  return (
    <div className="min-h-screen overflow-x-hidden bg-app-bg">
      <Navigation />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* PROFILE HEADER */}
        <motion.section
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="group relative overflow-hidden rounded-[2rem] border border-border bg-surface shadow-sm transition-shadow duration-500 hover:shadow-xl hover:shadow-primary/5"
        >
          {/* Cover */}
          <div
            className="relative h-52 overflow-hidden bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-500 sm:h-64"
            style={
              profile.coverImage
                ? {
                    backgroundImage: `url(${profile.coverImage})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : {}
            }
          >
            {!profile.coverImage && (
              <>
                <motion.div
                  animate={{
                    x: [0, 20, 0],
                    y: [0, -15, 0],
                    rotate: [0, 10, 0],
                  }}
                  transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -right-16 -top-32 h-80 w-80 rounded-full border-[35px] border-white/10"
                />

                <motion.div
                  animate={{
                    x: [0, -20, 0],
                    y: [0, 15, 0],
                  }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full border-[35px] border-white/10"
                />

                <div className="absolute right-1/4 top-10 h-32 w-32 rounded-full bg-blue-300/20 blur-3xl" />

                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10" />

                <div className="absolute bottom-6 left-7 text-white/90">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em]">
                    <Sparkles size={14} />
                    Your CircleUp Space
                  </div>
                </div>
              </>
            )}

            <div className="absolute right-5 top-5 flex gap-2">
              {profile.coverImage && (
                <button
                  type="button"
                  disabled={imageAction !== null}
                  onClick={removeCover}
                  aria-label="Remove cover"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/30 text-white backdrop-blur-md transition hover:bg-red-500"
                >
                  <Trash2 size={16} />
                </button>
              )}

              <button
                type="button"
                disabled={imageAction !== null}
                onClick={() => coverInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/25 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-black/45"
              >
                <Camera size={16} />
                Edit Cover
              </button>

              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={imageAction !== null}
                onChange={(e) => handleImageUpload(e, "coverImage")}
              />
            </div>
          </div>

          {/* Profile Information */}
          <div className="relative px-6 pb-7 sm:px-9">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="relative mt-5 flex items-end gap-4">
                {/* Avatar */}
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  className="relative shrink-0"
                >
                  <div className="relative rounded-[2rem] bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 p-1 shadow-xl shadow-primary/20">
                    <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[1.8rem] border-4 border-surface bg-gradient-to-br from-violet-500 to-indigo-600 text-3xl font-bold text-white sm:h-32 sm:w-32">
                      {profile.avatarImage ? (
                        <img
                          src={profile.avatarImage}
                          alt={profile.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        profile.avatar
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={imageAction !== null}
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Change profile picture"
                    className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl border-[3px] border-surface bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg transition hover:scale-110"
                  >
                    <Camera size={16} />
                  </button>

                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={imageAction !== null}
                    onChange={(e) => handleImageUpload(e, "avatarImage")}
                  />
                </motion.div>

                <div className="min-w-0 pb-2">
                  <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                    {profile.name}
                  </h1>

                  <p className="mt-1 text-sm font-medium text-primary">
                    {profile.username}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Community Member
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {profile.avatarImage && (
                  <button
                    type="button"
                    disabled={imageAction !== null}
                    onClick={removeAvatar}
                    className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted transition hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-500"
                  >
                    <Trash2 size={15} />
                    Remove Photo
                  </button>
                )}

                <button
                  type="button"
                  onClick={openEditor}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30"
                >
                  <Edit3 size={16} />
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Bio */}
            <p className="mt-7 max-w-2xl text-sm leading-7 text-muted">
              {profile.bio || "Add a short introduction about yourself."}
            </p>

            {/* Details */}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin size={15} />
                </div>
                {profile.location || "Location not added"}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CalendarDays size={15} />
                </div>
                Joined {profile.joinedDate}
              </div>
            </div>

            {/* Statistics */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border pt-6">
              {[
                {
                  value: myPosts.length,
                  label: "Posts",
                  icon: MessageSquare,
                  color: "from-violet-500 to-purple-500",
                },
                {
                  value: profile.followers,
                  label: "Followers",
                  icon: Users,
                  color: "from-blue-500 to-cyan-500",
                },
                {
                  value: profile.following,
                  label: "Following",
                  icon: Heart,
                  color: "from-pink-500 to-rose-500",
                },
              ].map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-2xl border border-border bg-app-bg/60 p-4 transition-shadow hover:shadow-lg hover:shadow-primary/5 sm:p-5"
                  >
                    <div
                      className={`absolute -right-5 -top-5 h-20 w-20 rounded-full bg-gradient-to-br ${stat.color} opacity-[0.08] blur-xl transition-opacity group-hover:opacity-20`}
                    />

                    <div className="relative flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md`}
                      >
                        <Icon size={18} />
                      </div>

                      <div>
                        <p className="text-xl font-extrabold text-text sm:text-2xl">
                          {stat.value}
                        </p>

                        <p className="mt-0.5 text-xs font-medium text-muted">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* PROFILE CONTENT */}
        <div className="mt-9 grid items-start gap-7 lg:grid-cols-3">
          {/* LEFT SIDEBAR */}
          <motion.aside
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Interests */}
            <motion.section
              variants={itemVariants}
              className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm transition-shadow hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/5 blur-2xl" />

              <div className="relative mb-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles size={17} className="text-primary" />
                    <h2 className="font-bold text-text">Interests</h2>
                  </div>

                  <p className="mt-1 text-xs text-muted">Things you enjoy</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFormData(profile);
                    setShowInterestEditor(true);
                  }}
                  aria-label="Edit interests"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition hover:rotate-90 hover:bg-primary hover:text-white"
                >
                  <Plus size={18} />
                </button>
              </div>

              <div className="relative flex flex-wrap gap-2">
                {profile.interests.map((interest, index) => {
                  const item = availableInterests.find(
                    (i) => i.name === interest,
                  );

                  const Icon = item?.icon || Heart;

                  const colors = [
                    "from-violet-500/10 to-purple-500/10 text-violet-600 border-violet-500/20",
                    "from-blue-500/10 to-cyan-500/10 text-blue-600 border-blue-500/20",
                    "from-pink-500/10 to-rose-500/10 text-pink-600 border-pink-500/20",
                    "from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-500/20",
                    "from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-500/20",
                  ];

                  return (
                    <motion.span
                      key={interest}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.06 }}
                      whileHover={{ scale: 1.06, y: -2 }}
                      className={`flex items-center gap-2 rounded-xl border bg-gradient-to-br px-3 py-2 text-xs font-semibold ${colors[index % colors.length]}`}
                    >
                      <Icon size={14} />
                      {interest}
                    </motion.span>
                  );
                })}

                {profile.interests.length === 0 && (
                  <p className="text-sm text-muted">No interests added yet.</p>
                )}
              </div>
            </motion.section>

            {/* Profile Overview */}
            <motion.section
              variants={itemVariants}
              className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm transition-shadow hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="absolute -bottom-12 -right-12 h-36 w-36 rounded-full bg-blue-500/5 blur-2xl" />

              <div className="relative">
                <div className="mb-6 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
                    <Orbit size={18} />
                  </div>

                  <h2 className="font-bold text-text">Profile Overview</h2>
                </div>

                <div className="space-y-5">
                  {[
                    {
                      icon: MessageSquare,
                      text: "Active community member",
                      color: "from-violet-500 to-purple-500",
                    },
                    {
                      icon: Users,
                      text: `${joinedCommunities.length} communities joined`,
                      color: "from-blue-500 to-cyan-500",
                    },
                    {
                      icon: Heart,
                      text: "Sharing common interests",
                      color: "from-pink-500 to-rose-500",
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.text}
                        className="flex items-center gap-3 text-sm text-muted"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-white shadow-md`}
                        >
                          <Icon size={17} />
                        </div>

                        {item.text}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.section>

            {/* Community Quick Info */}
            <motion.section
              variants={itemVariants}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-6 text-white shadow-lg shadow-indigo-500/15"
            >
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-[25px] border-white/10" />

              <div className="relative">
                <Sparkles size={22} className="mb-4 text-white/80" />

                <h3 className="text-lg font-bold">Find Your People</h3>

                <p className="mt-2 text-sm leading-6 text-white/75">
                  Discover communities, share ideas and connect with people who
                  share your interests.
                </p>

                <Link
                  to="/explore"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-600 transition hover:-translate-y-0.5 hover:bg-white/90"
                >
                  Explore Communities
                  <ArrowRight size={16} />
                </Link>
              </div>
            </motion.section>
          </motion.aside>

          {/* RIGHT CONTENT */}
          <section className="min-w-0 lg:col-span-2">
            {/* Tabs */}
            <div className="mb-6 rounded-2xl border border-border bg-surface p-2 shadow-sm">
              <div className="flex gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`relative flex-1 overflow-hidden rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                      activeTab === tab
                        ? "text-white"
                        : "text-muted hover:bg-app-bg hover:text-text"
                    }`}
                  >
                    {activeTab === tab && (
                      <motion.span
                        layoutId="profileTabIndicator"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 shadow-md shadow-primary/20"
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}

                    <span className="relative z-10">{tab}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {/* POSTS */}
                {activeTab === "Posts" && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-extrabold text-text">
                          Your Posts
                        </h2>

                        <p className="mt-1 text-sm text-muted">
                          Thoughts and ideas you've shared.
                        </p>
                      </div>

                      <span className="rounded-xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 px-4 py-2 text-sm font-bold text-primary">
                        {myPosts.length} Posts
                      </span>
                    </div>

                    {myPosts.length > 0 ? (
                      <div className="space-y-4">
                        {myPosts.map((post, index) => {
                          const isLiked =
                            localStorage.getItem(`circleUpLiked-${post.id}`) ===
                            "true";

                          let commentCount = 0;

                          try {
                            const savedComments = JSON.parse(
                              localStorage.getItem(
                                `circleUpComments-${post.communityId}`,
                              ) || "[]",
                            );

                            commentCount = savedComments.filter(
                              (comment: { postId: number }) =>
                                comment.postId === post.id,
                            ).length;
                          } catch {
                            commentCount = post.comments;
                          }

                          return (
                            <motion.div
                              key={`${post.communityId}-${post.id}`}
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                delay: index * 0.07,
                              }}
                            >
                              <Link
                                to={`/post/${post.id}`}
                                className="group relative block overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 sm:p-6"
                              >
                                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-100" />

                                {/* Post Header */}
                                <div className="relative flex items-center justify-between gap-3">
                                  <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-xl ring-1 ring-primary/10">
                                      {post.avatar}
                                    </div>

                                    <div className="min-w-0">
                                      <h3 className="truncate text-sm font-bold text-text">
                                        {post.author}
                                      </h3>

                                      <p className="mt-1 text-xs text-muted">
                                        {post.time}
                                      </p>
                                    </div>
                                  </div>

                                  <span className="shrink-0 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
                                    {post.tag}
                                  </span>
                                </div>

                                {/* Post Content */}
                                <div className="relative mt-5">
                                  <h3 className="text-lg font-bold text-text transition-colors group-hover:text-primary">
                                    {post.title}
                                  </h3>

                                  <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-7 text-muted">
                                    {post.content}
                                  </p>
                                </div>

                                {/* Engagement */}
                                <div className="relative mt-5 flex items-center gap-6 border-t border-border pt-4">
                                  <div
                                    className={`flex items-center gap-2 text-sm font-medium ${
                                      isLiked ? "text-rose-500" : "text-muted"
                                    }`}
                                  >
                                    <Heart
                                      size={17}
                                      fill={isLiked ? "currentColor" : "none"}
                                    />
                                    {post.likes + (isLiked ? 1 : 0)}
                                  </div>

                                  <div className="flex items-center gap-2 text-sm font-medium text-muted">
                                    <MessageSquare size={17} />
                                    {commentCount}
                                  </div>

                                  <div className="ml-auto flex items-center gap-1 text-xs font-bold text-primary transition group-hover:translate-x-1">
                                    View Post
                                    <ArrowRight size={15} />
                                  </div>
                                </div>
                              </Link>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
                          <MessageSquare size={28} />
                        </div>

                        <h3 className="text-xl font-bold text-text">
                          No posts yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                          You haven't shared anything yet. Start a discussion
                          and share your ideas with your communities.
                        </p>

                        <Link
                          to="/explore"
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                        >
                          <Plus size={17} />
                          Explore Communities
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* COMMUNITIES */}
                {activeTab === "Communities" && (
                  <div className="space-y-5">
                    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-6">
                      <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-indigo-500/10 blur-2xl" />

                      <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
                              <Users size={18} />
                            </div>

                            <h3 className="font-bold text-text">
                              Your Communities
                            </h3>
                          </div>

                          <p className="mt-2 text-sm text-muted">
                            You're part of {joinedCommunities.length}{" "}
                            communities.
                          </p>
                        </div>

                        <Link
                          to="/my-communities"
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                        >
                          View All Communities
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>

                    {communityPreview.length > 0 ? (
                      <div className="space-y-3">
                        {communityPreview.map((community, index) => (
                          <motion.div
                            key={community._id}
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.08 }}
                          >
                            <Link
                              to={`/community/${community._id}`}
                              className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
                            >
                              <div
                                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                                style={{ backgroundColor: community.color }}
                              >
                                <span
                                  role="img"
                                  aria-label={`${community.name} icon`}
                                >
                                  {community.icon}
                                </span>
                              </div>

                              <div className="min-w-0 flex-1">
                                <h4 className="truncate font-bold text-text transition-colors group-hover:text-primary">
                                  {community.name}
                                </h4>

                                <p className="mt-1 text-xs font-medium text-primary">
                                  {community.category}
                                </p>

                                <p className="mt-1 text-xs text-muted">
                                  {community.members.length} members
                                </p>
                              </div>

                              <ArrowRight
                                size={18}
                                className="shrink-0 text-muted transition-all group-hover:translate-x-1 group-hover:text-primary"
                              />
                            </Link>
                          </motion.div>
                        ))}

                        {joinedCommunities.length > 3 && (
                          <p className="pt-2 text-center text-xs font-medium text-muted">
                            + {joinedCommunities.length - 3} more communities
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-14 text-center">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
                          <Users size={27} />
                        </div>

                        <h3 className="text-lg font-bold text-text">
                          No communities yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                          Join communities that match your interests and connect
                          with people who share your passions.
                        </p>

                        <Link
                          to="/explore"
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
                        >
                          <Plus size={16} />
                          Explore Communities
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* SAVED POSTS */}
                {activeTab === "Saved" && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-extrabold text-text">
                          Saved Posts
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                          Posts you've bookmarked for later.
                        </p>
                      </div>

                      <span className="rounded-xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 px-4 py-2 text-sm font-bold text-primary">
                        {savedPosts.length} Saved
                      </span>
                    </div>

                    {savedPosts.length > 0 ? (
                      <div className="space-y-4">
                        {savedPosts.map((post, index) => {
                          const community = allCommunities.find(
                            (item) => item._id === String(post.communityId),
                          );

                          return (
                            <motion.div
                              key={post.id}
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.07 }}
                              className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 sm:p-6"
                            >
                              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/5 blur-2xl" />

                              <div className="relative">
                                {/* Header */}
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-xl ring-1 ring-primary/10">
                                      {post.avatar}
                                    </div>

                                    <div className="min-w-0">
                                      <h3 className="truncate text-sm font-bold text-text">
                                        {post.author}
                                      </h3>

                                      <p className="mt-1 truncate text-xs text-muted">
                                        {community?.name || "Community"} ·{" "}
                                        {post.time}
                                      </p>
                                    </div>
                                  </div>

                                  <span className="shrink-0 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
                                    {post.tag}
                                  </span>
                                </div>

                                {/* Content */}
                                <Link to={`/post/${post.id}`} className="block">
                                  <div className="mt-5">
                                    <h3 className="text-lg font-bold text-text transition-colors group-hover:text-primary">
                                      {post.title}
                                    </h3>

                                    <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-7 text-muted">
                                      {post.content}
                                    </p>
                                  </div>
                                </Link>

                                {/* Footer */}
                                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                                  <div className="flex items-center gap-5">
                                    <div className="flex items-center gap-2 text-sm font-medium text-muted">
                                      <Heart size={17} />
                                      {post.likes}
                                    </div>

                                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                                      <Bookmark size={17} fill="currentColor" />
                                      Saved
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = toggleSavedPost(
                                          post.id,
                                        );
                                        setSavedPostIds(updated);
                                      }}
                                      title="Remove from saved posts"
                                      aria-label="Remove saved post"
                                      className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-red-500/10 hover:text-red-500"
                                    >
                                      <Bookmark size={17} fill="currentColor" />
                                    </button>

                                    <Link
                                      to={`/post/${post.id}`}
                                      className="flex items-center gap-1 text-xs font-bold text-primary transition hover:translate-x-1"
                                    >
                                      View Post
                                      <ArrowRight size={15} />
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
                          <Bookmark size={28} />
                        </div>

                        <h3 className="text-xl font-bold text-text">
                          No saved posts
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                          Nothing saved yet. Bookmark posts you want to revisit.
                        </p>

                        <Link
                          to="/explore"
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                        >
                          <Plus size={17} />
                          Explore Communities
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* ACTIVITY */}
                {activeTab === "Activity" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl font-extrabold text-text">
                        Recent Activity
                      </h2>

                      <p className="mt-1 text-sm text-muted">
                        Your interactions and contributions across CircleUp.
                      </p>
                    </div>

                    {activities.length > 0 ? (
                      <div className="space-y-4">
                        {activities.map((activity, index) => {
                          const community = allCommunities.find(
                            (item) => item._id === String(activity.communityId),
                          );

                          const communityName =
                            activity.communityName ||
                            community?.name ||
                            "a community";

                          const targetPost = allPosts.find(
                            (post) => post.id === activity.postId,
                          );

                          const postTitle =
                            activity.postTitle || targetPost?.title || "a post";

                          const activityConfig = {
                            joined: {
                              icon: Users,
                              color: "from-blue-500 to-cyan-500",
                              background: "bg-blue-500/10",
                              message: `You joined ${communityName}`,
                            },
                            post: {
                              icon: FileText,
                              color: "from-violet-500 to-purple-500",
                              background: "bg-violet-500/10",
                              message: `You created a post in ${communityName}`,
                            },
                            like: {
                              icon: Heart,
                              color: "from-pink-500 to-rose-500",
                              background: "bg-pink-500/10",
                              message: `You liked "${postTitle}"`,
                            },
                            comment: {
                              icon: MessageCircle,
                              color: "from-emerald-500 to-teal-500",
                              background: "bg-emerald-500/10",
                              message: `You commented on "${postTitle}"`,
                            },
                          };

                          const config = activityConfig[activity.type];
                          const Icon = config.icon;

                          const activityLink =
                            activity.type === "joined" && activity.communityId
                              ? `/community/${activity.communityId}`
                              : activity.postId
                                ? `/post/${activity.postId}`
                                : null;

                          return (
                            <motion.div
                              key={activity.id}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="group relative flex gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 sm:p-5"
                            >
                              {/* Subtle background decoration */}
                              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-100" />

                              {/* Activity Icon */}
                              <div
                                className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.background}`}
                              >
                                <Icon size={20} className="text-primary" />
                              </div>

                              {/* Activity Details */}
                              <div className="relative min-w-0 flex-1">
                                {activityLink ? (
                                  <Link
                                    to={activityLink}
                                    className="text-sm font-semibold leading-6 text-text transition-colors hover:text-primary"
                                  >
                                    {config.message}
                                  </Link>
                                ) : (
                                  <p className="text-sm font-semibold leading-6 text-text">
                                    {config.message}
                                  </p>
                                )}

                                <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                                  <Clock size={13} />
                                  {formatActivityTime(activity.createdAt)}
                                </div>
                              </div>

                              {/* Activity Type */}
                              <div className="relative hidden shrink-0 sm:block">
                                <span className="rounded-full border border-border bg-app-bg px-3 py-1.5 text-[11px] font-semibold text-muted">
                                  {activity.type.charAt(0).toUpperCase() +
                                    activity.type.slice(1)}
                                </span>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
                          <Clock size={28} />
                        </div>

                        <h3 className="text-xl font-bold text-text">
                          No activity yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                          Your community activity will appear here as you
                          participate. Join communities, share posts and
                          interact with others.
                        </p>

                        <Link
                          to="/explore"
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                        >
                          <Plus size={17} />
                          Explore Communities
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* EDIT PROFILE MODAL */}
      <AnimatePresence>
        {(isEditing || showInterestEditor) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-md"
            onClick={closeEditor}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.25 }}
              className="my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="relative overflow-hidden border-b border-border bg-gradient-to-r from-violet-500/10 to-indigo-500/10 px-6 py-5">
                <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-primary">
                      <Sparkles size={16} />

                      <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                        Personalize
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-text">
                      {showInterestEditor ? "Edit Interests" : "Edit Profile"}
                    </h2>

                    <p className="mt-1 text-xs text-muted">
                      {showInterestEditor
                        ? "Choose the topics you are interested in."
                        : "Update your personal information."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeEditor}
                    aria-label="Close modal"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-muted shadow-sm transition hover:bg-red-500/10 hover:text-red-500"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
                {showInterestEditor ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {availableInterests.map((interest) => {
                      const Icon = interest.icon;
                      const selected = formData.interests.includes(
                        interest.name,
                      );

                      return (
                        <button
                          key={interest.name}
                          type="button"
                          onClick={() => toggleInterest(interest.name)}
                          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                            selected
                              ? "border-primary bg-gradient-to-br from-violet-500/10 to-indigo-500/10 text-primary shadow-sm"
                              : "border-border text-muted hover:border-primary/40 hover:bg-app-bg"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon size={20} />

                            <span className="text-sm font-semibold">
                              {interest.name}
                            </span>
                          </div>

                          {selected && <Check size={18} />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    {/* Name */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-text">
                        Full Name
                      </label>

                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter your name"
                        className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      />
                    </div>

                    {/* Username */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-text">
                        Username
                      </label>

                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        placeholder="@username"
                        className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      />
                    </div>

                    {/* Bio */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-text">
                        Bio
                      </label>

                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={4}
                        maxLength={250}
                        placeholder="Tell people about yourself..."
                        className="w-full resize-none rounded-xl border border-border bg-app-bg px-4 py-3 text-sm leading-6 text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      />

                      <p className="mt-1 text-right text-xs text-muted">
                        {formData.bio.length}/250
                      </p>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-text">
                        Location
                      </label>

                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="City, Country"
                        className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      />
                    </div>

                    {/* Interests shortcut */}
                    <button
                      type="button"
                      onClick={() => setShowInterestEditor(true)}
                      className="flex w-full items-center justify-between rounded-xl border border-dashed border-primary/40 bg-gradient-to-r from-violet-500/5 to-indigo-500/5 p-4 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary/10"
                    >
                      <span className="flex items-center gap-2">
                        <Heart size={17} />
                        Manage Interests
                      </span>

                      <Plus size={17} />
                    </button>
                  </>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-border bg-app-bg/50 px-6 py-4">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-muted transition hover:bg-surface hover:text-text"
                >
                  Cancel
                </button>

                <button
                  disabled={isSaving}
                  type="button"
                  onClick={
                    showInterestEditor && isEditing
                      ? () => setShowInterestEditor(false)
                      : handleSaveProfile
                  }
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Save size={16} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Profile;
