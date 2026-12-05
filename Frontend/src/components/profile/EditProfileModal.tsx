import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, Check, Heart, Plus, Save } from "lucide-react";

import type { ProfileHeaderData } from "./ProfileHeader";
import { availableInterests } from "./LeftCard/Interests";
import { toast } from "sonner";


const API_URL = import.meta.env.VITE_API_URL;

interface EditProfileModalProps {
  isOpen: boolean;
  initialView: "profile" | "interests";
  profile: ProfileHeaderData;

  onClose: () => void;
  onProfileUpdated: (profile: ProfileHeaderData) => void;
}

function EditProfileModal({
  isOpen,
  initialView,
  profile,
  onClose,
  onProfileUpdated,
}: EditProfileModalProps) {
  const [formData, setFormData] = useState<ProfileHeaderData>(profile);
  const [isSaving, setIsSaving] = useState(false);
  const [showInterestEditor, setShowInterestEditor] = useState(false);

  // Initialize modal whenever it opens.
  useEffect(() => {
    if (isOpen) {
      setFormData(profile);
      setShowInterestEditor(initialView === "interests");
    }
  }, [isOpen, initialView, profile]);

  // Handle form inputs.
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Toggle interests.
  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest],
    }));
  };

  // Save profile details.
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

      if (!serverProfile) {
        throw new Error("Profile data was not returned by the server.");
      }

      const updatedName = serverProfile.name || formData.name;

      const updatedProfile: ProfileHeaderData = {
        ...formData,
        name: updatedName,
        username: serverProfile.username || formData.username,
        bio: serverProfile.bio ?? formData.bio,
        location: serverProfile.location ?? formData.location,

        avatar: updatedName
          .split(" ")
          .filter(Boolean)
          .map((word: string) => word[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),

        avatarImage: serverProfile.avatarImage ?? profile.avatarImage,
        coverImage: serverProfile.coverImage ?? profile.coverImage,

        posts: profile.posts,
        followers: profile.followers,
        following: profile.following,

        interests: serverProfile.interests || formData.interests,
      };

      onProfileUpdated(updatedProfile);

      window.dispatchEvent(new Event("circleUpProfileUpdated"));

      onClose();

      toast.success("Profile updated successfully!");
    } catch (error) {
    toast.error(
  error instanceof Error ? error.message : "Unable to update profile.",
);
    } finally {
      setIsSaving(false);
    }
  };

  // Return to profile editor from interests.
  const handleBackToProfileEditor = () => {
    setShowInterestEditor(false);
  };

  // Determine whether interests were opened independently.
  const isStandaloneInterestEditor = initialView === "interests";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-3 py-4 backdrop-blur-md sm:items-center sm:px-4 sm:py-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.25 }}
           className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="relative overflow-hidden border-b border-border bg-gradient-to-r from-violet-500/10 to-indigo-500/10 px-4 py-4 sm:px-6 sm:py-5">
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
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-muted shadow-sm transition hover:bg-red-500/10 hover:text-red-500"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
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
            <div className="flex flex-col-reverse gap-2 border-t border-border bg-app-bg/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-6">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-muted transition hover:bg-surface hover:text-text sm:w-auto"
              >
                Cancel
              </button>

              <button
                disabled={isSaving}
                type="button"
                onClick={
                  showInterestEditor && !isStandaloneInterestEditor
                    ? handleBackToProfileEditor
                    : handleSaveProfile
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Save size={16} />

                {isSaving
                  ? "Saving..."
                  : showInterestEditor && !isStandaloneInterestEditor
                    ? "Back to Profile"
                    : "Save Changes"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default EditProfileModal;