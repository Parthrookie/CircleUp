import { motion } from "framer-motion";

interface ProfileTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = ["Posts", "Saved", "Communities"];

function ProfileTabs({ activeTab, onTabChange }: ProfileTabsProps) {
  return (
    <div className="mb-6 rounded-2xl border border-border bg-surface p-2 shadow-sm">
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`relative flex-1 overflow-hidden rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
              activeTab === tab
                ? "text-white"
                : "text-muted hover:bg-app-bg hover:text-text"
            }`}
          >
            {activeTab === tab && (
              <motion.span
                layoutId="profileTabIndicator"
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 shadow-md shadow-primary/20"
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                }}
              />
            )}

            <span className="relative z-10">{tab}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default ProfileTabs;