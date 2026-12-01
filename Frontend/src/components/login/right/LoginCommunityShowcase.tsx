import { motion, useReducedMotion } from "framer-motion";
import { Orbit, Users } from "lucide-react";

import { communities } from "./communityData";

export default function LoginCommunityShowcase() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative hidden min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#171044] via-[#21145c] to-[#171044] px-8 py-12 text-white lg:flex xl:px-12">
      {/* Ambient Background Lighting */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[110px]" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-500/25 blur-[110px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-[130px]" />

      {/* Subtle Background Dots */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-xl">
        {/* Branding */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-10 text-center"
        >
          <div className="mb-5 flex items-center justify-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg shadow-purple-500/10 backdrop-blur-xl">
              <Orbit size={34} className="text-purple-300" />
            </div>

            <span className="text-5xl font-extrabold tracking-tight">
              Circle<span className="text-purple-400">Up</span>
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight xl:text-4xl">
            Find Your People.
            <span className="mt-1 block text-purple-300">
              Find Your Circle.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-purple-200/80 xl:text-base">
            Discover communities built around the things you love. Connect,
            share, and grow together.
          </p>
        </motion.div>

        {/* Community Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-7"
        >
          {/* Dashboard Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-purple-300">
                Explore Together
              </p>

              <h3 className="mt-1 text-xl font-bold">
                Find your community
              </h3>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-400/15">
              <Users size={23} className="text-purple-300" />
            </div>
          </div>

          {/* Featured Communities */}
          <div className="grid grid-cols-2 gap-4">
            {communities.slice(0, 4).map((community, index) => {
              const Icon = community.icon;

              return (
                <motion.div
                  key={community.name}
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, y: 20 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: shouldReduceMotion ? 0 : 0.4 + index * 0.12,
                  }}
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -5, scale: 1.025 }
                  }
                  className={`relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-2xl border ${community.border} bg-gradient-to-br ${community.color} p-4 shadow-lg shadow-black/10`}
                >
                  {/* Decorative Glow */}
                  <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 blur-2xl" />

                  <div className="relative z-10 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                      <Icon
                        size={25}
                        className={community.iconColor}
                      />
                    </div>
                  </div>

                  <div className="relative z-10 mt-5">
                    <h4 className="text-sm font-bold">
                      {community.name}
                    </h4>

                    <p className="mt-1 text-[11px] text-white/65">
                      {community.members}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom Message */}
      <div className="absolute bottom-7 z-10 flex items-center gap-2 text-xs text-purple-200/60">
        <Orbit size={14} />
        One platform. Countless connections.
      </div>
    </section>
  );
}