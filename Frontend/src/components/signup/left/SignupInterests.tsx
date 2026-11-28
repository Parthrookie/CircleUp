import {
  Code2,
  Palette,
  Gamepad2,
  Music,
  BookOpen,
  Camera,
  Dumbbell,
  Film,
  Check,
} from "lucide-react";

interface SignupInterestsProps {
  selectedInterests: string[];
  toggleInterest: (interest: string) => void;
}

const interests = [
  { name: "Technology", icon: Code2 },
  { name: "Art & Design", icon: Palette },
  { name: "Gaming", icon: Gamepad2 },
  { name: "Music", icon: Music },
  { name: "Books", icon: BookOpen },
  { name: "Photography", icon: Camera },
  { name: "Fitness", icon: Dumbbell },
  { name: "Anime", icon: Film },
];

const SignupInterests = ({
  selectedInterests,
  toggleInterest,
}: SignupInterestsProps) => {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-800">
            Choose Your Interests
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Select topics you enjoy. Choose multiple.
          </p>
        </div>

        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600">
          {selectedInterests.length} selected
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {interests.map((interest) => {
          const isSelected = selectedInterests.includes(interest.name);
          const Icon = interest.icon;

          return (
            <button
              key={interest.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleInterest(interest.name)}
              className={`relative flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${
                isSelected
                  ? "border-violet-500 bg-violet-50 text-violet-700 ring-2 ring-violet-100"
                  : "border-gray-200 bg-white text-gray-600 hover:border-violet-300 hover:bg-violet-50/50"
              }`}
            >
              <Icon size={17} />

              <span>{interest.name}</span>

              {isSelected && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-white">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SignupInterests;