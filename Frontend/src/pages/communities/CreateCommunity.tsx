import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { createCommunity } from "../../services/communityService";

import { ArrowLeft, Sparkles } from "lucide-react";

import CommunityInformation from "../../components/createCommunity/CommunityInformation";
import CommunityAppearance from "../../components/createCommunity/CommunityAppearance";
import CommunityPrivacy from "../../components/createCommunity/CommunityPrivacy";
import CommunityRules from "../../components/createCommunity/CommunityRules";
import CreateCommunitySubmit from "../../components/createCommunity/CreateCommunitySubmit";
import CreateCommunityPreview from "../../components/createCommunity/CreateCommunityPreview";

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

  const [createdCommunityId, setCreatedCommunityId] = useState<string | null>(
    null,
  );
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [message, setMessage] = useState("");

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
            Bring people together around something they love. Create a space,
            share ideas, and build meaningful connections.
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
            <CommunityInformation
              name={name}
              setName={setName}
              description={description}
              setDescription={setDescription}
              category={category}
              setCategory={setCategory}
              errors={errors}
              setErrors={setErrors}
              setMessage={setMessage}
            />

            {/* COMMUNITY APPEARANCE */}
            <CommunityAppearance
              icon={icon}
              setIcon={setIcon}
              banner={banner}
              setBanner={setBanner}
            />

            {/* COMMUNITY PRIVACY */}
            <CommunityPrivacy privacy={privacy} setPrivacy={setPrivacy} />

            {/* COMMUNITY RULES */}
            <CommunityRules rules={rules} setRules={setRules} />

            {/* SUBMIT SECTION */}
            <CreateCommunitySubmit
              message={message}
              createdCommunityId={createdCommunityId}
              submitError={submitError}
              isSubmitting={isSubmitting}
            />
          </div>

          {/* RIGHT COLUMN - LIVE PREVIEW */}
          <CreateCommunityPreview
            name={name}
            category={category}
            privacy={privacy}
            description={description}
            icon={icon}
            banner={banner}
            rules={rules}
          />
        </form>
      </main>
    </div>
  );
}

export default CreateCommunity;
