import { Users, ArrowUpRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import type { Community } from "../../types/community";

interface CommunityCardProps {
  community: Community;
}

function CommunityCard({ community }: CommunityCardProps) {
  const memberCount = community.memberCount ?? community.members.length;

  const formattedMemberCount = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(memberCount);

  return (
    <Link
      to={`/community/${community._id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10"
    >

      {/* ==========================================
          CARD BANNER
      ========================================== */}

      <div
        className="relative h-32 overflow-hidden sm:h-36"
        style={{
          background:
            community.banner ??
            "linear-gradient(135deg, #635bdb, #312e81)",
        }}
      >

        {/* Decorative Elements */}

        <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border-[22px] border-white/10 transition-transform duration-500 group-hover:scale-110" />

        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-36 w-36 rounded-full bg-white/10 blur-2xl" />

        <div className="pointer-events-none absolute bottom-0 left-0 h-20 w-full bg-gradient-to-t from-black/10 to-transparent" />

        {/* Top Category Label */}

        <div className="absolute left-5 top-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md sm:text-xs">
            <Sparkles size={12} />
            {community.category}
          </span>
        </div>

        {/* Arrow */}

        <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-primary">
          <ArrowUpRight size={19} />
        </div>

      </div>

      {/* ==========================================
          COMMUNITY CONTENT
      ========================================== */}

      <div className="relative flex flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6">

        {/* Community Icon */}

        <div className="-mt-9 mb-4 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-2xl border-4 border-surface bg-app-bg text-4xl shadow-lg transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-3">
          {community.icon}
        </div>

        {/* Community Name */}

        <h3 className="text-xl font-bold tracking-tight text-text transition-colors duration-300 group-hover:text-primary sm:text-2xl">
          {community.name}
        </h3>

        {/* Description */}

        <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted">
          {community.description}
        </p>

        {/* Bottom Information */}

        <div className="mt-auto pt-6">

          <div className="flex items-center justify-between border-t border-border pt-4">

            {/* Member Count */}

            <div className="flex items-center gap-2.5">

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                <Users size={17} />
              </div>

              <div>

                <p className="text-sm font-bold text-text">
                  {formattedMemberCount}
                </p>

                <p className="text-[11px] font-medium text-muted">
                  Community Members
                </p>

              </div>

            </div>

            {/* View Community */}

            <div className="flex items-center gap-1.5 text-xs font-bold text-primary transition-all duration-300 group-hover:gap-2.5">
              Explore
              <ArrowUpRight size={15} />
            </div>

          </div>

        </div>

      </div>

    </Link>
  );
}

export default CommunityCard;