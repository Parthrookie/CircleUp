import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, RefObject, PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  CalendarDays,
  Edit3,
  Users,
  MessageSquare,
  Camera,
  Trash2,
  Sparkles,
  X,
  Check,
  Move,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export interface ProfileHeaderData {
  name: string;
  username: string;
  bio: string;
  location: string;
  joinedDate: string;
  createdAt?: string;
  avatar: string;
  avatarImage: string;
  coverImage: string;
  coverPosition: {
    x: number;
    y: number;
  };
  posts: number;
  followers: number;
  following: number;
  interests: string[];
}

interface ProfileHeaderProps {
  profile: ProfileHeaderData;
  myPostsTotal: number;
  communityCount: number;
  imageAction: "avatar" | "cover" | null;

  avatarInputRef: RefObject<HTMLInputElement | null>;
  coverInputRef: RefObject<HTMLInputElement | null>;

  onOpenEditor: () => void;
  onRemoveAvatar: () => void;
  onRemoveCover: () => void;

  onImageUpload: (
    file: File,
    type: "avatarImage" | "coverImage",
    position?: { x: number; y: number },
  ) => Promise<void>;
}

function getCircleUpAge(createdAt?: string) {
  if (!createdAt) return "—";

  const joined = new Date(createdAt);
  const now = new Date();

  if (Number.isNaN(joined.getTime()) || joined > now) {
    return "—";
  }

  let years = now.getFullYear() - joined.getFullYear();
  let months = now.getMonth() - joined.getMonth();
  let days = now.getDate() - joined.getDate();

  if (days < 0) {
    months--;

    const previousMonthDays = new Date(
      now.getFullYear(),
      now.getMonth(),
      0,
    ).getDate();

    days += previousMonthDays;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years > 0) {
    return `${years} year${years !== 1 ? "s" : ""}${
      months > 0
        ? `, ${months} month${months !== 1 ? "s" : ""}`
        : ""
    }`;
  }

  if (months > 0) {
    return `${months} month${months !== 1 ? "s" : ""}`;
  }

  if (days > 0) {
    return `${days} day${days !== 1 ? "s" : ""}`;
  }

  return "Today";
}

// Crop the selected avatar into a square image before uploading.
async function cropAvatarImage(
  file: File,
  position: { x: number; y: number },
  zoom: number,
): Promise<File> {
  const imageUrl = URL.createObjectURL(file);

  try {
    const image = new Image();

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Unable to load image."));
      image.src = imageUrl;
    });

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    const baseSize = Math.min(width, height);
    const cropSize = baseSize / zoom;

    const sourceX = (width - cropSize) * (position.x / 100);
    const sourceY = (height - cropSize) * (position.y / 100);

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to process the selected image.");
    }

    context.drawImage(
      image,
      sourceX,
      sourceY,
      cropSize,
      cropSize,
      0,
      0,
      512,
      512,
    );

    const mimeType = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ].includes(file.type)
      ? file.type
      : "image/jpeg";

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Unable to create cropped image."));
          }
        },
        mimeType,
        0.92,
      );
    });

    const extension =
      mimeType === "image/png"
        ? "png"
        : mimeType === "image/webp"
          ? "webp"
          : "jpg";

    return new File(
      [blob],
      `avatar-${Date.now()}.${extension}`,
      { type: mimeType },
    );
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function ProfileHeader({
  profile,
  myPostsTotal,
  communityCount,
  imageAction,
  avatarInputRef,
  coverInputRef,
  onOpenEditor,
  onRemoveAvatar,
  onRemoveCover,
  onImageUpload,
}: ProfileHeaderProps) {
  // Cover crop state
  const [selectedCover, setSelectedCover] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [cropPosition, setCropPosition] = useState(
    profile.coverPosition ?? { x: 50, y: 50 },
  );

  // Avatar crop state
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState("");
  const [avatarPosition, setAvatarPosition] = useState({
    x: 50,
    y: 50,
  });
  const [avatarZoom, setAvatarZoom] = useState(1);
  const [isAvatarSaving, setIsAvatarSaving] = useState(false);

  const cropContainerRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  const avatarDragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  // Cover preview URL
  useEffect(() => {
    if (!selectedCover) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedCover);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedCover]);

  // Avatar preview URL
  useEffect(() => {
    if (!selectedAvatar) {
      setAvatarPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedAvatar);
    setAvatarPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedAvatar]);

  useEffect(() => {
    if (!selectedCover) {
      setCropPosition(profile.coverPosition ?? { x: 50, y: 50 });
    }
  }, [profile.coverPosition, selectedCover]);

  const stats = [
    {
      value: myPostsTotal,
      label: "Posts",
      icon: MessageSquare,
      color: "from-violet-500 to-purple-500",
    },
    {
      value: communityCount,
      label: "Communities",
      icon: Users,
      color: "from-blue-500 to-cyan-500",
    },
    {
      value: getCircleUpAge(profile.createdAt),
      label: "CircleUp Age",
      icon: CalendarDays,
      color: "from-pink-500 to-rose-500",
      isDate: true,
    },
  ];

  // Handle cover selection
  const handleCoverSelection = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setSelectedCover(file);
    setCropPosition({ x: 50, y: 50 });

    e.target.value = "";
  };

  // Handle avatar selection and open its adjustment modal
  const handleAvatarSelection = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setSelectedAvatar(file);
    setAvatarPosition({ x: 50, y: 50 });
    setAvatarZoom(1);

    e.target.value = "";
  };

  // Cover dragging
  const handleCropPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!previewUrl) return;

    e.preventDefault();

    dragRef.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCropPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = cropContainerRef.current;

    if (!drag || !container || drag.pointerId !== e.pointerId) return;

    const rect = container.getBoundingClientRect();

    const deltaX = e.clientX - drag.x;
    const deltaY = e.clientY - drag.y;

    setCropPosition((previous) => ({
      x: Math.max(
        0,
        Math.min(100, previous.x - (deltaX / rect.width) * 100),
      ),
      y: Math.max(
        0,
        Math.min(100, previous.y - (deltaY / rect.height) * 100),
      ),
    }));

    dragRef.current = {
      ...drag,
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handleCropPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Avatar dragging
  const handleAvatarPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!avatarPreviewUrl) return;

    e.preventDefault();

    avatarDragRef.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleAvatarPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = avatarDragRef.current;

    if (!drag || drag.pointerId !== e.pointerId) return;

    const rect = e.currentTarget.getBoundingClientRect();

    const deltaX = e.clientX - drag.x;
    const deltaY = e.clientY - drag.y;

    setAvatarPosition((previous) => ({
      x: Math.max(
        0,
        Math.min(
          100,
          previous.x - (deltaX / rect.width) * 100,
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          100,
          previous.y - (deltaY / rect.height) * 100,
        ),
      ),
    }));

    avatarDragRef.current = {
      ...drag,
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handleAvatarPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    avatarDragRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Cancel cover adjustment
  const cancelCoverSelection = () => {
    setSelectedCover(null);
    setCropPosition(profile.coverPosition ?? { x: 50, y: 50 });
  };

  // Save adjusted cover
  const saveCoverSelection = async () => {
    if (!selectedCover) return;

    await onImageUpload(selectedCover, "coverImage", cropPosition);

    setSelectedCover(null);
  };

  // Cancel avatar adjustment
  const cancelAvatarSelection = () => {
    if (isAvatarSaving) return;

    setSelectedAvatar(null);
    setAvatarPosition({ x: 50, y: 50 });
    setAvatarZoom(1);
  };

  // Crop and upload avatar
  const saveAvatarSelection = async () => {
    if (!selectedAvatar || isAvatarSaving) return;

    try {
      setIsAvatarSaving(true);

      const croppedFile = await cropAvatarImage(
        selectedAvatar,
        avatarPosition,
        avatarZoom,
      );

      await onImageUpload(croppedFile, "avatarImage");

      setSelectedAvatar(null);
      setAvatarPosition({ x: 50, y: 50 });
      setAvatarZoom(1);
    } catch (error) {
      console.error("Avatar crop failed:", error);
    } finally {
      setIsAvatarSaving(false);
    }
  };

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="group relative overflow-hidden rounded-[2rem] border border-border bg-surface shadow-sm transition-shadow duration-500 hover:shadow-xl hover:shadow-primary/5"
      >
        {/* Cover */}
        <div className="relative h-52 overflow-hidden bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-500 sm:h-64">
          {profile.coverImage ? (
            <img
              src={profile.coverImage}
              alt="Profile cover"
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                objectPosition: `${profile.coverPosition?.x ?? 50}% ${profile.coverPosition?.y ?? 50}%`,
              }}
            />
          ) : (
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
                onClick={onRemoveCover}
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
              onChange={handleCoverSelection}
            />
          </div>
        </div>

        {/* Profile Information */}
        <div className="relative px-4 pb-6 sm:px-9 sm:pb-7">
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
                  onChange={handleAvatarSelection}
                />
              </motion.div>

              <div className="min-w-0 pb-2">
                <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                  {profile.name}
                </h1>

                <p className="mt-1 text-sm font-medium text-primary">
                  {profile.username}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.avatarImage && (
                <button
                  type="button"
                  disabled={imageAction !== null}
                  onClick={onRemoveAvatar}
                  className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted transition hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-500"
                >
                  <Trash2 size={15} />
                  Remove Photo
                </button>
              )}

              <button
                type="button"
                onClick={onOpenEditor}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30"
              >
                <Edit3 size={16} />
                Edit Profile
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-8 grid grid-cols-3 gap-2 border-t border-border pt-6 sm:gap-3">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="group relative min-w-0 overflow-hidden rounded-2xl border border-border bg-app-bg/60 p-2.5 transition-shadow hover:shadow-lg hover:shadow-primary/5 sm:p-5"
                >
                  <div
                    className={`absolute -right-5 -top-5 h-20 w-20 rounded-full bg-gradient-to-br ${stat.color} opacity-[0.08] blur-xl transition-opacity group-hover:opacity-20`}
                  />

                  <div className="relative flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:gap-3 sm:text-left">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md sm:h-10 sm:w-10`}
                    >
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0">
                      <p
                        className={`font-extrabold text-text ${
                          stat.isDate
                           ? "text-xs leading-tight sm:text-base"
  : "text-lg sm:text-2xl"
                        }`}
                      >
                        {stat.value}
                      </p>

                      <p className="mt-0.5 text-[10px] font-medium leading-tight text-muted sm:text-xs">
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

      {/* Avatar Adjustment Editor */}
      <AnimatePresence>
        {selectedAvatar && avatarPreviewUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                cancelAvatarSelection();
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-7">
                <div>
                  <h2 className="text-lg font-bold text-text">
                    Adjust Profile Picture
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Position and zoom your picture before saving.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={cancelAvatarSelection}
                  disabled={isAvatarSaving}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-app-bg hover:text-text disabled:opacity-50"
                  aria-label="Close avatar editor"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="p-5 sm:p-7">
                <div className="flex flex-col items-center">
                  {/* Circular avatar preview */}
                  <div
                    className="relative h-64 w-64 max-w-full touch-none cursor-grab overflow-hidden rounded-full border-4 border-primary/30 bg-black shadow-xl active:cursor-grabbing"
                    onPointerDown={handleAvatarPointerDown}
                    onPointerMove={handleAvatarPointerMove}
                    onPointerUp={handleAvatarPointerUp}
                    onPointerCancel={handleAvatarPointerUp}
                  >
                    <img
                      src={avatarPreviewUrl}
                      alt="Profile picture preview"
                      draggable={false}
                      className="pointer-events-none h-full w-full select-none object-cover"
                      style={{
                        objectPosition: `${avatarPosition.x}% ${avatarPosition.y}%`,
                        transform: `scale(${avatarZoom})`,
                      }}
                    />

                    <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/30" />

                    <div className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/55 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
                      <Move size={13} />
                      Drag to adjust
                    </div>
                  </div>

                  <p className="mt-5 text-center text-xs text-muted">
                    Move the image inside the circle to adjust its position.
                  </p>
                </div>

                {/* Zoom controls */}
                <div className="mt-7">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-text">
                      Zoom
                    </span>

                    <span className="text-xs font-medium text-muted">
                      {Math.round(avatarZoom * 100)}%
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setAvatarZoom((previous) =>
                          Math.max(1, Number((previous - 0.1).toFixed(1))),
                        )
                      }
                      disabled={avatarZoom <= 1}
                      aria-label="Zoom out"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted transition hover:bg-app-bg disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ZoomOut size={17} />
                    </button>

                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.1"
                      value={avatarZoom}
                      onChange={(e) =>
                        setAvatarZoom(Number(e.target.value))
                      }
                      aria-label="Avatar zoom level"
                      className="h-2 w-full cursor-pointer accent-violet-600"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setAvatarZoom((previous) =>
                          Math.min(3, Number((previous + 0.1).toFixed(1))),
                        )
                      }
                      disabled={avatarZoom >= 3}
                      aria-label="Zoom in"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted transition hover:bg-app-bg disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ZoomIn size={17} />
                    </button>
                  </div>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cancelAvatarSelection}
                    disabled={isAvatarSaving}
                    className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted transition hover:bg-app-bg disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => void saveAvatarSelection()}
                    disabled={isAvatarSaving || imageAction !== null}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isAvatarSaving || imageAction === "avatar" ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Check size={17} />
                        Save Picture
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cover Crop Editor */}
      <AnimatePresence>
        {selectedCover && previewUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                cancelCoverSelection();
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="w-full max-w-3xl overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-7">
                <div>
                  <h2 className="text-lg font-bold text-text">
                    Adjust Cover Image
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Drag the image to choose what appears on your profile.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={cancelCoverSelection}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-app-bg hover:text-text"
                  aria-label="Close crop editor"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="p-5 sm:p-7">
                <div
                  ref={cropContainerRef}
                  className="relative aspect-[3/1] w-full touch-none cursor-grab overflow-hidden rounded-2xl bg-black active:cursor-grabbing"
                  onPointerDown={handleCropPointerDown}
                  onPointerMove={handleCropPointerMove}
                  onPointerUp={handleCropPointerUp}
                  onPointerCancel={handleCropPointerUp}
                >
                  <img
                    src={previewUrl}
                    alt="Cover crop preview"
                    draggable={false}
                    className="pointer-events-none h-full w-full select-none object-cover"
                    style={{
                      objectPosition: `${cropPosition.x}% ${cropPosition.y}%`,
                    }}
                  />

                  <div className="pointer-events-none absolute inset-0 border border-white/30" />

                  <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/55 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
                    <Move size={13} />
                    Drag to adjust
                  </div>
                </div>

                <p className="mt-4 text-center text-xs text-muted">
                  Preview of your profile cover. The image will automatically
                  fill the cover area without stretching.
                </p>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cancelCoverSelection}
                    disabled={imageAction !== null}
                    className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted transition hover:bg-app-bg"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => void saveCoverSelection()}
                    disabled={imageAction !== null}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {imageAction === "cover" ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Check size={17} />
                        Save Cover
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ProfileHeader;