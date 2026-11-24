import type { ReactNode } from "react";

import {
  Users,
  CalendarDays,
  ShieldCheck,
  MessageCircle,
  Lock,
  Send,
  CheckCircle2,
  Globe2,
  Plus,
  Settings,
  ChevronDown,
} from "lucide-react";

import type { Community } from "../../types/community";

interface CommunityHeroProps {
  membershipControl: ReactNode;
  community: Community;
  isPrivate: boolean;
  joined: boolean;
  isOwner: boolean;
  canViewDiscussions: boolean;
  discussionCount: number;
  showManagePanel: boolean;

  onManageClick: () => void;
}

function formatCreatedDate(date?: string) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function CommunityHero({
  community,
  isPrivate,
  joined,
  isOwner,
 membershipControl,
  canViewDiscussions,
  discussionCount,
  showManagePanel,

  onManageClick,
}: CommunityHeroProps) {
  return (
    <section
      className="relative isolate overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-10 lg:p-12"
      style={{
        background:
          community.banner || "linear-gradient(135deg, #635bdb, #312e81)",
      }}
    >
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />

      <div className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-4xl shadow-lg backdrop-blur">
            {community.icon}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
              {community.category}
            </span>

            <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {isPrivate ? (
                <>
                  <Lock size={13} />
                  Private Community
                </>
              ) : (
                <>
                  <Globe2 size={13} />
                  Public Community
                </>
              )}
            </span>

            {joined && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck size={13} />
                Member
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            {community.name}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
            {community.description}
          </p>

          {/* Community Statistics */}

          <div className="mt-7 flex flex-wrap gap-5">
            <div className="flex items-center gap-2 text-sm text-white/90">
              <Users size={18} />
              <span>
                <strong>
                  {community.memberCount ?? community.members.length}
                </strong>{" "}
                Members
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-white/90">
              <MessageCircle size={18} />
              <span>
                <strong>
                  {canViewDiscussions ? discussionCount : "Private"}
                </strong>{" "}
                Discussions
              </span>
            </div>

            {community.createdAt && (
              <div className="flex items-center gap-2 text-sm text-white/90">
                <CalendarDays size={18} />
                <span>Created {formatCreatedDate(community.createdAt)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Membership and Owner Controls */}

        <div className="flex shrink-0 flex-col gap-3">
  {membershipControl}

  {isOwner && (
    <button
      onClick={onManageClick}
      className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
    >
      <Settings size={17} />
      Manage Community
      <ChevronDown
        size={16}
        className={`transition-transform ${
          showManagePanel ? "rotate-180" : ""
        }`}
      />
    </button>
  )}
</div>
      </div>
    </section>
  );
}

export default CommunityHero;
