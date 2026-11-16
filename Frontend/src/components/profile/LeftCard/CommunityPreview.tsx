import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";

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

function CommunityPreview() {
  return (
    <motion.section
      variants={itemVariants}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-6 text-white shadow-lg shadow-indigo-500/15"
    >
      {/* Decorative Background */}
      <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-[25px] border-white/10" />

      <div className="relative">
        <Sparkles size={22} className="mb-4 text-white/80" />

        <h3 className="text-lg font-bold">Find Your People</h3>

        <p className="mt-2 text-sm leading-6 text-white/75">
          Discover communities, share ideas and connect with people who
          share your interests.
        </p>

        <Link
          to="/explore"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-600 transition hover:-translate-y-0.5 hover:bg-white/90"
        >
          Explore Communities
          <ArrowRight size={16} />
        </Link>
      </div>
    </motion.section>
  );
}

export default CommunityPreview;