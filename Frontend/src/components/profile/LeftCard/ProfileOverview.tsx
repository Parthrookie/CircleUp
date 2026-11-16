import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Orbit,
  Sparkles,
  UserRound,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Shield,
  ArrowUpRight,
  AtSign,
} from "lucide-react";

export interface ProfileCommunityRole {
  communityId: string;
  communityName: string;
  role: "owner" | "moderator";
}

interface ProfileOverviewProps {
  name: string;
  bio: string;
  location: string;
  joinedDate: string;
  communityRoles: ProfileCommunityRole[];
}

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

function ProfileOverview({
  name,
  bio,
  location,
  joinedDate,
  communityRoles,
}: ProfileOverviewProps) {
  const hasBio = bio?.trim().length > 0;
  const hasLocation = location?.trim().length > 0;
  const hasJoinedDate = joinedDate?.trim().length > 0;

  return (
    <motion.section
      variants={itemVariants}
      className="group relative max-h-[420px] overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-300 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/5 "
    >
      {/* Decorative Background */}
      <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet-500/5 blur-3xl transition-colors duration-500 group-hover:bg-violet-500/10 " />

      <div className="absolute -bottom-20 -left-16 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />

      <div className="relative max-h-[420px] overflow-y-auto p-6  [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {/* Header */}
        <div className="mb-7 flex items-center gap-3">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
            <Orbit size={23} />

            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-surface">
              <Sparkles size={10} className="text-primary" />
            </span>
          </div>

          <div>
            <h2 className="text-base font-bold text-text">About Me</h2>
            <p className="mt-0.5 text-xs text-muted">
              A little more about who I am
            </p>
          </div>
        </div>

        {/* Name */}
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <AtSign size={14} className="text-primary" />
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
              Name
            </p>
          </div>

          <h3 className="text-xl font-extrabold tracking-tight text-text">
            {name || "Name not available"}
          </h3>
        </div>

        {/* Bio */}
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <UserRound size={15} className="text-primary" />
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
              About
            </p>
          </div>

          {hasBio ? (
            <div className="rounded-xl border border-border/70 bg-app-bg/40 p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-text/80">
                {bio}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-app-bg/50 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles size={17} />
              </div>

              <p className="text-xs leading-5 text-muted">
                No bio added yet. Tell the community a little about yourself.
              </p>
            </div>
          )}
        </div>

        {/* Personal Details */}
        <div className="grid grid-cols-1 gap-3 border-t border-border pt-5">
          {/* Location */}
          <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-app-bg/50 p-3 transition-colors hover:border-primary/20">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MapPin size={18} />
            </div>

            <div className="min-w-0 pt-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Location
              </p>

              <p className="mt-1 break-words text-sm font-semibold text-text">
                {hasLocation ? location : "Not added"}
              </p>
            </div>
          </div>

          {/* Join Date */}
          <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-app-bg/50 p-3 transition-colors hover:border-primary/20">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays size={18} />
            </div>

            <div className="min-w-0 pt-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Member Since
              </p>

              <p className="mt-1 text-sm font-semibold text-text">
                {hasJoinedDate ? joinedDate : "Date unavailable"}
              </p>
            </div>
          </div>
        </div>

        {/* Community Roles */}
        {communityRoles.length > 0 && (
          <div className="mt-6 border-t border-border pt-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-text">
                    Community Roles
                  </h3>
                  <p className="text-[11px] text-muted">
                    Communities you help manage
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                {communityRoles.length}
              </span>
            </div>

            <div className="space-y-2">
              {communityRoles.map((item) => {
                const isOwner = item.role === "owner";

                return (
                  <div
                    key={item.communityId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-app-bg/50 p-3 transition-all duration-200 hover:border-primary/30 hover:bg-primary/[0.03]"
                  >
                    <Link
                      to={`/community/${item.communityId}`}
                      className="group/community flex min-w-0 items-center gap-2 text-sm font-semibold text-text transition-colors hover:text-primary"
                      title={`Visit ${item.communityName}`}
                    >
                      <span className="min-w-0 truncate">
                        {item.communityName}
                      </span>

                      <ArrowUpRight
                        size={14}
                        className="shrink-0 opacity-0 transition-all duration-200 group-hover/community:-translate-y-0.5 group-hover/community:translate-x-0.5 group-hover/community:opacity-100"
                      />
                    </Link>

                    <span
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isOwner
                          ? "bg-violet-500/10 text-violet-600"
                          : "bg-blue-500/10 text-blue-600"
                      }`}
                    >
                      {isOwner ? (
                        <ShieldCheck size={13} />
                      ) : (
                        <Shield size={13} />
                      )}

                      {isOwner ? "Admin" : "Moderator"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center gap-2 border-t border-border pt-4">
          <Sparkles size={14} className="shrink-0 text-primary" />

          <p className="text-xs font-medium text-muted">
            Every story makes your circle unique.
          </p>
        </div>
      </div>
    </motion.section>
  );
}

export default ProfileOverview;