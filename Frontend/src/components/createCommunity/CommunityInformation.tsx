import type { Dispatch, SetStateAction } from "react";
import { Users } from "lucide-react";

import { categories } from "../../data/communities";
import { inputClass } from "./createCommunityStyles";

interface CommunityInformationProps {
  name: string;
  setName: Dispatch<SetStateAction<string>>;

  description: string;
  setDescription: Dispatch<SetStateAction<string>>;

  category: string;
  setCategory: Dispatch<SetStateAction<string>>;

  errors: Record<string, string>;
  setErrors: Dispatch<SetStateAction<Record<string, string>>>;

  setMessage: Dispatch<SetStateAction<string>>;
}

function CommunityInformation({
  name,
  setName,
  description,
  setDescription,
  category,
  setCategory,
  errors,
  setErrors,
  setMessage,
}: CommunityInformationProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Users size={21} />
        </div>

        <div>
          <h2 className="text-lg font-bold">Community Information</h2>

          <p className="text-sm text-muted">
            Tell people what your community is about.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Community Name */}
        <div>
          <label
            htmlFor="communityName"
            className="mb-2 block text-sm font-semibold"
          >
            Community Name <span className="text-red-500">*</span>
          </label>

          <input
            id="communityName"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((previous) => ({
                ...previous,
                name: "",
              }));
              setMessage("");
            }}
            placeholder="e.g. Anime Lovers, Web Developers..."
            maxLength={40}
            aria-invalid={Boolean(errors.name)}
            className={`${inputClass} ${
              errors.name ? "border-red-500 focus:border-red-500" : ""
            }`}
          />

          <div className="mt-2 flex justify-between gap-3">
            {errors.name ? (
              <p className="text-xs text-red-500">{errors.name}</p>
            ) : (
              <p className="text-xs text-muted">
                Choose a memorable name.
              </p>
            )}

            <span className="shrink-0 text-xs text-muted">
              {name.length}/40
            </span>
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="communityDescription"
            className="mb-2 block text-sm font-semibold"
          >
            Description <span className="text-red-500">*</span>
          </label>

          <textarea
            id="communityDescription"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setErrors((previous) => ({
                ...previous,
                description: "",
              }));
              setMessage("");
            }}
            placeholder="What is your community about? What can members expect?"
            rows={5}
            maxLength={300}
            aria-invalid={Boolean(errors.description)}
            className={`${inputClass} resize-none ${
              errors.description
                ? "border-red-500 focus:border-red-500"
                : ""
            }`}
          />

          <div className="mt-2 flex justify-between gap-3">
            {errors.description ? (
              <p className="text-xs text-red-500">
                {errors.description}
              </p>
            ) : (
              <p className="text-xs text-muted">
                Make your community interesting to potential members.
              </p>
            )}

            <span className="shrink-0 text-xs text-muted">
              {description.length}/300
            </span>
          </div>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="communityCategory"
            className="mb-2 block text-sm font-semibold"
          >
            Category <span className="text-red-500">*</span>
          </label>

          <select
            id="communityCategory"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setErrors((previous) => ({
                ...previous,
                category: "",
              }));
              setMessage("");
            }}
            className={`${inputClass} ${
              errors.category ? "border-red-500" : ""
            }`}
          >
            <option value="">Select a category</option>

            {categories
              .filter((item) => item !== "All")
              .map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            <option value="Other">Other</option>
          </select>

          {errors.category && (
            <p className="mt-2 text-xs text-red-500">
              {errors.category}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default CommunityInformation;