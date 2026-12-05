import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";


import { useCommunities } from "../../context/CommunityContext";
import { getCommunities } from "../../services/communityService";

import type { Community } from "../../types/community";

import ProfileHeader from "../../components/profile/ProfileHeader";
import type { ProfileHeaderData } from "../../components/profile/ProfileHeader";

import Interests from "../../components/profile/LeftCard/Interests";
import CommunityPreview from "../../components/profile/LeftCard/CommunityPreview";
import ProfileOverview, {
  type ProfileCommunityRole,
} from "../../components/profile/LeftCard/ProfileOverview";

import ProfileTabs from "../../components/profile/ProfileTabs/ProfileTabs";
import PostTab from "../../components/profile/ProfileTabs/PostTab";
import SavedTab from "../../components/profile/ProfileTabs/SavedTab";
import CommunityTab from "../../components/profile/ProfileTabs/CommunityTab";

import EditProfileModal from "../../components/profile/EditProfileModal";

import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL;

type ProfileData = ProfileHeaderData;

const emptyProfile: ProfileData = {
  name: "",
  username: "",
  bio: "",
  location: "",
  joinedDate: "",
  avatar: "",
  avatarImage: "",
  coverImage: "",
  coverPosition: { x: 50, y: 50 },
  posts: 0,
  followers: 0,
  following: 0,
  interests: [],
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

function Profile() {
  const [activeTab, setActiveTab] = useState("Posts");

  // Profile state
  const [profile, setProfile] = useState<ProfileData>(emptyProfile);
  const [currentUserId, setCurrentUserId] = useState("");

  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [postCount, setPostCount] = useState(0);

  // Edit modal state
  const [editorMode, setEditorMode] = useState<"profile" | "interests" | null>(
    null,
  );

  // Image upload state
  const [imageAction, setImageAction] = useState<"avatar" | "cover" | null>(
    null,
  );

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Community state
  const { joinedCommunities: joinedCommunityIds } = useCommunities();

  const [allCommunities, setAllCommunities] = useState<Community[]>([]);

  // Fetch profile from backend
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

        if (!serverProfile) {
          throw new Error("Profile data was not returned by the server.");
        }

        // The profile API returns the user's ID as `id`.
        setCurrentUserId(serverProfile.id);

        const name = serverProfile.name || "";

        const updatedProfile: ProfileData = {
          name,
          username: serverProfile.username || "",
          bio: serverProfile.bio || "",
          location: serverProfile.location || "",

          joinedDate: serverProfile.createdAt
            ? new Date(serverProfile.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })
            : "",
          createdAt: serverProfile.createdAt || "",

          avatar: name
            .split(" ")
            .filter(Boolean)
            .map((word: string) => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),

          avatarImage: serverProfile.avatarImage || "",
          coverImage: serverProfile.coverImage || "",

          coverPosition: {
            x: serverProfile.coverPosition?.x ?? 50,
            y: serverProfile.coverPosition?.y ?? 50,
          },

          posts: serverProfile.postsCount ?? serverProfile.posts ?? 0,

          followers:
            serverProfile.followersCount ?? serverProfile.followers ?? 0,

          following:
            serverProfile.followingCount ?? serverProfile.following ?? 0,

          interests: serverProfile.interests || [],
        };

        setProfile(updatedProfile);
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

  // Fetch user's communities
  useEffect(() => {
    let isMounted = true;

    const fetchCommunities = async () => {
      try {
        const response = await getCommunities({ mine: true });

        if (isMounted) {
          setAllCommunities(response.communities || []);
        }
      } catch (error) {
        console.error("Failed to fetch user communities:", error);
      }
    };

    fetchCommunities();

    return () => {
      isMounted = false;
    };
  }, []);

  // Joined communities for the Communities tab
  const joinedCommunities = allCommunities.filter((community) =>
    joinedCommunityIds.includes(community._id),
  );

  // Calculate current user's Admin and Moderator roles
  const communityRoles: ProfileCommunityRole[] = allCommunities.flatMap(
    (community) => {
      const role =
        community.currentUserRole ??
        (community.owner?._id === currentUserId
          ? "owner"
          : community.members?.find(
              (member) => member.user?._id === currentUserId,
            )?.role);

      if (role !== "owner" && role !== "moderator") {
        return [];
      }

      return [
        {
          communityId: community._id,
          communityName: community.name,
          role,
        },
      ];
    },
  );

  // Upload avatar or cover image to Cloudinary
  // Upload avatar or cover image to Cloudinary
  const handleImageUpload = async (
    file: File,
    type: "avatarImage" | "coverImage",
    position?: { x: number; y: number },
  ) => {
    const imageType = type === "avatarImage" ? "avatar" : "cover";

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPEG, PNG and WebP images are allowed.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Please select an image smaller than 2 MB.");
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

      let savedPosition = { x: 50, y: 50 };

      // Save crop position after successfully uploading the cover
      if (imageType === "cover" && position) {
        const positionResponse = await fetch(
          `${API_URL}/profile/cover-position`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(position),
          },
        );

        const positionData = await positionResponse.json();

        if (!positionResponse.ok) {
          throw new Error(
            positionData.message || "Failed to save cover position.",
          );
        }

        savedPosition = positionData.coverPosition || position;
      }

      setProfile((prev) => ({
        ...prev,
        [type]: imageUrl,
        ...(imageType === "cover" && {
          coverPosition: savedPosition,
        }),
      }));

      window.dispatchEvent(new Event("circleUpProfileUpdated"));

      toast.success(
  imageType === "avatar"
    ? "Profile picture updated successfully!"
    : "Cover image updated successfully!",
);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to upload image.");
    } finally {
      setImageAction(null);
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
        ...(imageType === "cover" && {
          coverPosition: { x: 50, y: 50 },
        }),
      }));

      window.dispatchEvent(new Event("circleUpProfileUpdated"));

     toast.success(
  imageType === "avatar"
    ? "Profile picture removed successfully!"
    : "Cover image removed successfully!",
);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to remove image.");
    } finally {
      setImageAction(null);
    }
  };

  const removeAvatar = () => {
    removeProfileImage("avatarImage");
  };

  const removeCover = () => {
    removeProfileImage("coverImage");
  };

  // Open and close edit modal
  const openEditor = () => {
    setEditorMode("profile");
  };

  const closeEditor = () => {
    setEditorMode(null);
  };

  // Update profile after successful save from modal
  const handleProfileUpdated = (updatedProfile: ProfileData) => {
    setProfile(updatedProfile);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-app-bg">
     
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {isProfileLoading && (
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
            Loading profile...
          </div>
        )}

        {profileError && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500">
            {profileError}
          </div>
        )}

        {/* PROFILE HEADER */}
        <ProfileHeader
          profile={profile}
          myPostsTotal={postCount}
          communityCount={joinedCommunities.length}
          imageAction={imageAction}
          avatarInputRef={avatarInputRef}
          coverInputRef={coverInputRef}
          onOpenEditor={openEditor}
          onRemoveAvatar={removeAvatar}
          onRemoveCover={removeCover}
          onImageUpload={handleImageUpload}
        />

        {/* PROFILE CONTENT */}
        <div className="mt-9 grid min-w-0 grid-cols-1 items-start gap-7 lg:grid-cols-3">
          {/* LEFT SIDEBAR */}
          <motion.aside
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full min-w-0 space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            <Interests
              interests={profile.interests}
              onEdit={() => setEditorMode("interests")}
            />

            <ProfileOverview
              name={profile.name}
              bio={profile.bio}
              location={profile.location}
              joinedDate={profile.joinedDate}
              communityRoles={communityRoles}
            />

            <CommunityPreview />
          </motion.aside>

          {/* RIGHT CONTENT */}
          <section className="min-w-0 lg:col-span-2">
            <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {activeTab === "Posts" && (
                  <PostTab onTotalChange={setPostCount} />
                )}

                {activeTab === "Communities" && (
                  <CommunityTab joinedCommunities={joinedCommunities} />
                )}

                {activeTab === "Saved" && <SavedTab />}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* EDIT PROFILE MODAL */}
      <EditProfileModal
        isOpen={editorMode !== null}
        initialView={editorMode ?? "profile"}
        profile={profile}
        onClose={closeEditor}
        onProfileUpdated={handleProfileUpdated}
      />
    </div>
  );
}

export default Profile;
