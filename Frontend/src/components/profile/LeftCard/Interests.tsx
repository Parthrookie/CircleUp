import { motion } from "framer-motion";
import {
  Sparkles,
  Heart,
  Code2,
  Palette,
  Gamepad2,
  Music,
  BookOpen,
  Plus,
} from "lucide-react";

export const availableInterests = [
  { name: "Technology", icon: Code2 },
  { name: "Art & Design", icon: Palette },
  { name: "Gaming", icon: Gamepad2 },
  { name: "Music", icon: Music },
  { name: "Books", icon: BookOpen },
];

interface InterestsProps {
  interests: string[];
  onEdit: () => void;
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

function Interests({ interests, onEdit }: InterestsProps) {
  return (
    <motion.section
      variants={itemVariants}
      className="relative w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-sm transition-shadow hover:shadow-lg hover:shadow-primary/5 sm:p-6"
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
          onClick={onEdit}
          aria-label="Edit interests"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition hover:rotate-90 hover:bg-primary hover:text-white"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="relative flex flex-wrap gap-2 sm:gap-2.5">
        {interests.map((interest, index) => {
          const item = availableInterests.find((i) => i.name === interest);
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

        {interests.length === 0 && (
          <p className="text-sm text-muted">No interests added yet.</p>
        )}
      </div>
    </motion.section>
  );
}

export default Interests;