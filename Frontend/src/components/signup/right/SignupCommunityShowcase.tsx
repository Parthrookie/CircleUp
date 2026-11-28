import { motion, useReducedMotion } from "framer-motion";
import {
  Orbit,
  Gamepad2,
  Palette,
  Music,
  Code2,
  Users,
} from "lucide-react";

const showcaseCommunities = [
  {
    name: "Gaming Zone",
    icon: Gamepad2,
    color: "from-purple-400/25 to-purple-700/20",
    iconColor: "text-purple-200",
    border: "border-purple-300/25",
  },
  {
    name: "Digital Artists",
    icon: Palette,
    color: "from-pink-400/25 to-pink-700/20",
    iconColor: "text-pink-200",
    border: "border-pink-300/25",
  },
  {
    name: "Music Lovers",
    icon: Music,
    color: "from-yellow-400/25 to-orange-600/20",
    iconColor: "text-yellow-200",
    border: "border-yellow-300/25",
  },
  {
    name: "Code Together",
    icon: Code2,
    color: "from-blue-400/25 to-blue-700/20",
    iconColor: "text-blue-200",
    border: "border-blue-300/25",
  },
];

const SignupCommunityShowcase = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative hidden min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#171044] via-[#21145c] to-[#171044] px-8 py-12 text-white lg:flex xl:px-12">
      {/* Ambient Background */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[110px]" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-500/25 blur-[110px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-[130px]" />

      {/* Background Dots */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />

      <div className="relative z-10 w-full max-w-xl">
        {/* Branding */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -20 }}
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
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 30, scale: 0.96 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto w-full max-w-[540px] rounded-[2rem] border border-white/15 bg-white/[0.08] px-7 py-9 shadow-2xl shadow-black/20 backdrop-blur-2xl"
        >
          {/* Dashboard Header */}
          <div className="mb-8 flex items-center justify-between">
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

          {/* Community Cards */}
          <div className="grid grid-cols-2 gap-x-7 gap-y-10 px-2 py-3">
            {showcaseCommunities.map((community, index) => {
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
                    shouldReduceMotion ? undefined : { scale: 1.025 }
                  }
                  className={`relative flex min-h-[165px] flex-col justify-between overflow-hidden rounded-2xl border ${community.border} bg-gradient-to-br ${community.color} p-5 shadow-lg shadow-black/10
                    ${
                      index === 0
                        ? "-translate-y-2"
                        : index === 1
                          ? "translate-y-2"
                          : index === 2
                            ? "translate-x-2"
                            : "-translate-x-2 translate-y-1"
                    }
                  `}
                >
                  <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 blur-2xl" />

                  {/* Community Icon */}
                  <div className="relative z-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner">
                    <Icon
                      size={42}
                      strokeWidth={1.8}
                      className={community.iconColor}
                    />
                  </div>

                  {/* Community Name */}
                  <div className="relative z-10">
                    <h4 className="text-base font-bold leading-snug">
                      {community.name}
                    </h4>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Spacing */}
          <div className="h-3" />
        </motion.div>
      </div>

      {/* Bottom Message */}
      <div className="absolute bottom-7 z-10 flex items-center gap-2 text-xs text-purple-200/60">
        <Orbit size={14} />
        One platform. Countless connections.
      </div>
    </section>
  );
};

export default SignupCommunityShowcase;