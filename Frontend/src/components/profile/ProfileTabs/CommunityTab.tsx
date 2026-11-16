import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, ArrowRight, Plus } from "lucide-react";

import type { Community } from "../../../types/community";

interface CommunityTabProps {
  joinedCommunities: Community[];
}

function CommunityTab({ joinedCommunities }: CommunityTabProps) {
  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-indigo-500/10 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
                <Users size={18} />
              </div>

              <h3 className="font-bold text-text">Your Communities</h3>
            </div>

            <p className="mt-2 text-sm text-muted">
              You're part of {joinedCommunities.length} communities.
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

      {/* Community List */}
      {joinedCommunities.length > 0 ? (
        <div className="rounded-2xl border border-border bg-app-bg/50 p-3 sm:p-4">
          <div className="space-y-3">
            {joinedCommunities.map((community, index) => (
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
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/15 text-primary">
            <Users size={27} />
          </div>

          <h3 className="text-lg font-bold text-text">
            No communities yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            Join communities that match your interests and connect with people
            who share your passions.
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
  );
}

export default CommunityTab;