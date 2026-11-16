import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { createCommunity } from "../../services/communityService";

import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Users,
  Globe2,
  Lock,
  Plus,
  X,
  Image,
  Eye,
  ShieldCheck,
  Check,
  Info,
  Palette,
  Trash2,
} from "lucide-react";


import { categories } from "../../data/communities";

function CreateCommunity() {
  // Form States
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [icon, setIcon] = useState("🌟");

  const [privacy, setPrivacy] = useState<"public" | "private">("public");

  const [banner, setBanner] = useState(
    "linear-gradient(135deg, #7c3aed, #312e81)",
  );

  const [rules, setRules] = useState<string[]>([
    "Respect everyone and their opinions.",
  ]);

  const [newRule, setNewRule] = useState("");

  const [createdCommunityId, setCreatedCommunityId] = useState<string | null>(null);
const [submitError, setSubmitError] = useState("");
const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [message, setMessage] = useState("");

  // Available Community Icons
  const communityIcons = [
    "🌟", "🎌", "💻", "🎨", "🎮",
    "📚", "📸", "💪", "🎧", "🚀",
    "⚽", "🌍", "🔬", "🎬", "🐱",
    "✈️", "🍳", "🎯", "💡", "🎵",
  ];

  // Available Banner Themes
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

  // Add Community Rule
  const handleAddRule = () => {
    const trimmedRule = newRule.trim();

    if (!trimmedRule) return;

    if (rules.length >= 10) return;

    if (trimmedRule.length > 120) return;

    setRules((previous) => [...previous, trimmedRule]);
    setNewRule("");
  };

  // Remove Community Rule
  const handleRemoveRule = (index: number) => {
    setRules((previous) =>
      previous.filter((_, ruleIndex) => ruleIndex !== index),
    );
  };

  // Validate Form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Community name is required.";
    } else if (name.trim().length < 3) {
      newErrors.name = "Community name must contain at least 3 characters.";
    }

    if (!description.trim()) {
      newErrors.description = "Community description is required.";
    } else if (description.trim().length < 10) {
      newErrors.description =
        "Description must contain at least 10 characters.";
    }

    if (!category) {
      newErrors.category = "Please select a community category.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle Form Submission
// Handle Form Submission
const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  setMessage("");
  setSubmitError("");

  if (createdCommunityId !== null || isSubmitting) return;

  if (!validateForm()) {
    return;
  }

  try {
    setIsSubmitting(true);

    const response = await createCommunity({
      name: name.trim(),
      description: description.trim(),
      category,
      icon,
      banner,
      privacy,
      rules,
    });

    const newCommunity = response.community;

    setCreatedCommunityId(newCommunity._id);

    setMessage(
      `"${newCommunity.name}" has been created successfully! Your community is saved.`,
    );
  } catch (error) {
    setSubmitError(
      error instanceof Error
        ? error.message
        : "Something went wrong while creating your community.",
    );
  } finally {
    setIsSubmitting(false);
  }
};

  // Shared Input Styling
  const inputClass =
    "w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition-all duration-200 placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/10";

  return (
    <div className="min-h-screen bg-app-bg text-text">
     

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        {/* Back Navigation */}
        <Link
          to="/explore"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to Explore
        </Link>

        {/* Page Header */}
        <div className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-bold tracking-wider text-primary">
            <Sparkles size={15} />
            BUILD YOUR COMMUNITY
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Create Your Community
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">
            Bring people together around something they love. Create a
            space, share ideas, and build meaningful connections.
          </p>
        </div>

        {/* Main Layout */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid items-start gap-8 lg:grid-cols-[1fr_350px]"
        >
          {/* LEFT COLUMN */}
          <div className="min-w-0 space-y-8">

            {/* COMMUNITY INFORMATION */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">

              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Community Information
                  </h2>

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

            {/* COMMUNITY APPEARANCE */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">

              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Palette size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Community Appearance
                  </h2>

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

            {/* COMMUNITY PRIVACY */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">

              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Community Privacy
                  </h2>

                  <p className="text-sm text-muted">
                    Decide how people can access your community.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                {/* Public */}
                <button
                  type="button"
                  onClick={() => setPrivacy("public")}
                  aria-pressed={privacy === "public"}
                  className={`rounded-2xl border p-5 text-left transition-all duration-200 ${
                    privacy === "public"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-app-bg hover:border-primary/40"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <Globe2 size={25} className="text-primary" />

                    {privacy === "public" && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                        Selected
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold">Public Community</h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Anyone can discover, view posts, and join your community.
                  </p>
                </button>

                {/* Private */}
                <button
                  type="button"
                  onClick={() => setPrivacy("private")}
                  aria-pressed={privacy === "private"}
                  className={`rounded-2xl border p-5 text-left transition-all duration-200 ${
                    privacy === "private"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-app-bg hover:border-primary/40"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <Lock size={25} className="text-primary" />

                    {privacy === "private" && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                        Selected
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold">Private Community</h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Only approved members can view posts and participate.
                    Membership requires approval.
                  </p>
                </button>

              </div>

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-primary/5 p-4">
                <Info size={18} className="mt-0.5 shrink-0 text-primary" />

                <p className="text-xs leading-6 text-muted">
                  {privacy === "public"
                    ? "Public communities are discoverable by everyone. Members can join without waiting for approval."
                    : "Private communities are discoverable, but users must request membership. Only approved members can access community posts."}
                </p>
              </div>

            </section>

            {/* COMMUNITY RULES */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">

              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Community Rules
                  </h2>

                  <p className="text-sm text-muted">
                    Set expectations for your members.
                  </p>
                </div>
              </div>

              {/* Existing Rules */}
              <div className="space-y-3">
                {rules.length > 0 ? (
                  rules.map((rule, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-border bg-app-bg p-3"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>

                      <p className="min-w-0 flex-1 break-words text-sm text-text">
                        {rule}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleRemoveRule(index)}
                        aria-label={`Remove rule ${index + 1}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                    <ShieldCheck
                      size={25}
                      className="mx-auto text-muted"
                    />

                    <p className="mt-2 text-sm font-semibold">
                      No rules added yet
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Add some guidelines for your community members.
                    </p>
                  </div>
                )}
              </div>

              {/* Add Rule */}
              <div className="mt-5">
                <label
                  htmlFor="newRule"
                  className="mb-2 block text-sm font-semibold"
                >
                  Add a Rule
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="newRule"
                    type="text"
                    value={newRule}
                    onChange={(event) => setNewRule(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddRule();
                      }
                    }}
                    placeholder="e.g. Be respectful to everyone..."
                    maxLength={120}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={handleAddRule}
                    disabled={
                      !newRule.trim() ||
                      rules.length >= 10 ||
                      newRule.trim().length > 120
                    }
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={17} />
                    Add Rule
                  </button>
                </div>

                <p className="mt-2 text-xs text-muted">
                  You can add up to 10 rules. Each rule can contain up to 120
                  characters.
                </p>
              </div>

            </section>

            {/* SUBMIT SECTION */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">

            {message && (
  <div
    role="status"
    className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4"
  >
    <div className="flex items-start gap-3">
      <Check size={19} className="mt-0.5 shrink-0 text-green-500" />

      <div>
        <p className="text-sm font-semibold text-green-600 dark:text-green-400">
          Community Created!
        </p>

        <p className="mt-1 text-sm leading-6 text-green-600 dark:text-green-400">
          {message}
        </p>

        {createdCommunityId !== null && (
          <p className="mt-2 text-xs text-green-600 dark:text-green-400">
            Community ID: {createdCommunityId}
          </p>
        )}
      </div>
    </div>
  </div>
)}

{submitError && (
  <div
    role="alert"
    className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
  >
    {submitError}
  </div>
)}

              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold">
                    Ready to build your community?
                  </h3>

                  <p className="mt-1 text-sm text-muted">
                    Review your details before continuing.
                  </p>
                </div>

                <button
  type="submit"
  disabled={createdCommunityId !== null || isSubmitting}
  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
>
  {createdCommunityId !== null ? (
  <>
    <Check size={17} />
    Community Created
  </>
) : isSubmitting ? (
  <>
    Creating...
  </>
) : (
  <>
    Create Community
    <ArrowRight size={17} />
  </>
)}

</button>
              </div>

            </section>

          </div>

          {/* RIGHT COLUMN - LIVE PREVIEW */}
          <aside className="space-y-6 lg:sticky lg:top-24">

            <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">

              {/* Preview Header */}
              <div className="flex items-center gap-2 border-b border-border p-5">
                <Eye size={19} className="text-primary" />

                <div>
                  <h2 className="font-bold">
                    Live Preview
                  </h2>

                  <p className="text-xs text-muted">
                    See how your community will look.
                  </p>
                </div>
              </div>

              {/* Banner Preview */}
              <div
                className="relative flex h-36 items-center justify-center overflow-hidden"
                style={{ background: banner }}
              >
                <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[25px] border-white/10" />

                <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

                <span className="relative z-10 text-6xl drop-shadow-lg">
                  {icon}
                </span>
              </div>

              {/* Community Details */}
              <div className="p-5">

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-xl font-extrabold tracking-tight">
                      {name.trim() || "Your Community"}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-primary">
                      {category || "Community Category"}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary">
                    {privacy === "public" ? "Public" : "Private"}
                  </span>
                </div>

                <p className="mt-4 min-h-20 break-words text-sm leading-6 text-muted">
                  {description.trim() ||
                    "Your community description will appear here. Tell people what makes your community special."}
                </p>

                {/* Preview Stats */}
                <div className="mt-5 flex items-center gap-4 border-y border-border py-4">
                  <div className="flex items-center gap-2 text-muted">
                    <Users size={16} />

                    <span className="text-xs font-semibold">
                      1 member
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-muted">
                    {privacy === "public" ? (
                      <Globe2 size={16} />
                    ) : (
                      <Lock size={16} />
                    )}

                    <span className="text-xs font-semibold">
                      {privacy === "public" ? "Open to all" : "Approval required"}
                    </span>
                  </div>
                </div>

                {/* Preview Rules */}
                <div className="mt-5">
                  <h4 className="text-sm font-bold">
                    Community Rules
                  </h4>

                  {rules.length > 0 ? (
                    <div className="mt-3 space-y-3">
                      {rules.slice(0, 4).map((rule, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[10px] font-bold text-primary">
                            {index + 1}
                          </span>

                          <p className="text-xs leading-5 text-muted">
                            {rule}
                          </p>
                        </div>
                      ))}

                      {rules.length > 4 && (
                        <p className="text-xs font-semibold text-primary">
                          +{rules.length - 4} more rules
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-muted">
                      No community rules added.
                    </p>
                  )}
                </div>

              </div>
            </section>

            {/* Helpful Information */}
            <section className="rounded-2xl border border-primary/10 bg-primary/5 p-5">

              <div className="flex items-center gap-2">
                <Info size={17} className="text-primary" />

                <h3 className="text-sm font-bold">
                  Before You Create
                </h3>
              </div>

              <ul className="mt-4 space-y-3 text-xs leading-5 text-muted">
                <li className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  Choose a clear and memorable community name.
                </li>

                <li className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  Write a description that explains your community's purpose.
                </li>

                <li className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  Set rules to encourage a friendly environment.
                </li>

                <li className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  Select privacy settings that suit your community.
                </li>
              </ul>

            </section>

          </aside>

        </form>

      </main>
    </div>
  );
}

export default CreateCommunity;