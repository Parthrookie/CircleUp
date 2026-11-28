import type { Dispatch, SetStateAction } from "react";
import { Palette, Check } from "lucide-react";

interface CommunityAppearanceProps {
  icon: string;
  setIcon: Dispatch<SetStateAction<string>>;
  banner: string;
  setBanner: Dispatch<SetStateAction<string>>;
}

function CommunityAppearance({
  icon,
  setIcon,
  banner,
  setBanner,
}: CommunityAppearanceProps) {
  const communityIcons = [
    "🌟", "🎌", "💻", "🎨", "🎮",
    "📚", "📸", "💪", "🎧", "🚀",
    "⚽", "🌍", "🔬", "🎬", "🐱",
    "✈️", "🍳", "🎯", "💡", "🎵",
  ];

  const bannerThemes = [
    {
      name: "Royal Purple",
      value: "linear-gradient(135deg, #7c3aed, #312e81)",
    },
    {
      name: "Ocean Blue",
      value: "linear-gradient(135deg, #2563eb, #0f172a)",
    },
    {
      name: "Sunset",
      value: "linear-gradient(135deg, #f97316, #be123c)",
    },
    {
      name: "Forest",
      value: "linear-gradient(135deg, #059669, #064e3b)",
    },
    {
      name: "Rose",
      value: "linear-gradient(135deg, #ec4899, #831843)",
    },
    {
      name: "Dark",
      value: "linear-gradient(135deg, #475569, #0f172a)",
    },
  ];

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Palette size={21} />
        </div>

        <div>
          <h2 className="text-lg font-bold">Community Appearance</h2>

          <p className="text-sm text-muted">
            Give your community its own identity.
          </p>
        </div>
      </div>

      {/* Community Icon */}
      <div>
        <label className="mb-2 block text-sm font-semibold">
          Community Icon
        </label>

        <p className="mb-4 text-sm text-muted">
          Choose an emoji that represents your community.
        </p>

        <div className="flex flex-wrap gap-3">
          {communityIcons.map((emoji) => {
            const isSelected = icon === emoji;

            return (
              <button
                key={emoji}
                type="button"
                onClick={() => setIcon(emoji)}
                aria-label={`Select ${emoji} as community icon`}
                aria-pressed={isSelected}
                className={`flex h-12 w-12 items-center justify-center rounded-xl border text-2xl transition-all duration-200 hover:-translate-y-0.5 ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-md shadow-primary/10 ring-2 ring-primary/20"
                    : "border-border bg-app-bg hover:border-primary/40"
                }`}
              >
                {emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Banner Theme */}
      <div className="mt-8 border-t border-border pt-7">
        <label className="mb-2 block text-sm font-semibold">
          Community Banner
        </label>

        <p className="mb-4 text-sm text-muted">
          Choose a color theme for your community.
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {bannerThemes.map((theme) => {
            const isSelected = banner === theme.value;

            return (
              <button
                key={theme.name}
                type="button"
                onClick={() => setBanner(theme.value)}
                aria-label={`Select ${theme.name} banner`}
                aria-pressed={isSelected}
                className={`relative h-20 overflow-hidden rounded-xl border-2 transition-all duration-200 hover:-translate-y-0.5 ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-transparent"
                }`}
                style={{ background: theme.value }}
              >
                <span className="absolute bottom-2 left-3 text-xs font-bold text-white">
                  {theme.name}
                </span>

                {isSelected && (
                  <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-indigo-600">
                    <Check size={14} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CommunityAppearance;