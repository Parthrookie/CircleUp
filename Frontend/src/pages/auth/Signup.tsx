import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";

import { motion, useReducedMotion } from "framer-motion";
import {
  Orbit,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Code2,
  Palette,
  Gamepad2,
  Music,
  BookOpen,
  Camera,
  Dumbbell,
  Film,
  Users,
  Check,
} from "lucide-react";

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

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.65 5.93c4.46-4.13 7.11-10.21 7.11-17.58Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.93 23.93 0 0 0 0 21.56l7.98-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.87l-7.65-5.93c-2.13 1.43-4.86 2.3-8.25 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();
  const { googleLogin } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const shouldReduceMotion = useReducedMotion();

  const toggleInterest = (interest: string) => {
    setSelectedInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : [...previous, interest],
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (selectedInterests.length === 0) {
      setErrorMessage("Please select at least one interest.");
      return;
    }

    if (!acceptedTerms) {
      setErrorMessage("Please accept the Terms and Conditions.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            interests: selectedInterests,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccessMessage(
        "Your CircleUp account has been created successfully! You can now log in.",
      );

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      setSelectedInterests([]);
      setAcceptedTerms(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignup = async (credential: string) => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      setIsSubmitting(true);

      await googleLogin(credential);

      navigate("/");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Google sign-up failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleError = () => {
    setErrorMessage("Unable to initialize Google Sign-In. Please try again.");
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[3fr_2fr]">
      {/* LEFT SIDE - SIGNUP FORM */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f0ff] px-5 py-10 sm:px-10 lg:px-10 xl:px-14">
        <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-purple-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl" />
        <div className="pointer-events-none absolute right-20 top-16 h-20 w-20 rounded-full border border-purple-300/30" />

        <div className="relative z-10 w-full max-w-2xl">
          {/* Logo */}
          <Link to="/" className="mb-8 inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-purple-500/20">
              <Orbit size={29} />
            </div>

            <span className="text-3xl font-extrabold tracking-tight text-[#17172a]">
              Circle<span className="text-primary">Up</span>
            </span>
          </Link>

          {/* Signup Card */}
          <div className="rounded-3xl border border-white/70 bg-white p-6 shadow-xl shadow-purple-900/10 sm:p-8 lg:p-9">
            <div className="mb-7">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#17172a] sm:text-4xl">
                Create Your Account ✨
              </h1>

              <p className="mt-3 text-[15px] leading-relaxed text-gray-500">
                Join communities, discover interests and find your people.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div>
                <h2 className="mb-4 text-sm font-bold text-gray-800">
                  Personal Information
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Full Name
                    </label>

                    <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                      <User size={19} className="shrink-0 text-gray-400" />

                      <input
                        id="signup-name"
                        name="name"
                        type="text"
                        placeholder="Enter your name"
                        autoComplete="name"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full min-w-0 bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Email Address
                    </label>

                    <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                      <Mail size={19} className="shrink-0 text-gray-400" />

                      <input
                        id="signup-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full min-w-0 bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Password
                    </label>

                    <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                      <Lock size={19} className="shrink-0 text-gray-400" />

                      <input
                        id="signup-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="w-full min-w-0 bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="shrink-0 text-gray-400 transition hover:text-primary"
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>

                    <p className="mt-1.5 text-xs text-gray-400">
                      Use at least 8 characters.
                    </p>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Confirm Password
                    </label>

                    <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                      <Lock size={19} className="shrink-0 text-gray-400" />

                      <input
                        id="signup-confirm-password"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        autoComplete="new-password"
                        required
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            confirmPassword: e.target.value,
                          })
                        }
                        className="w-full min-w-0 bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="shrink-0 text-gray-400 transition hover:text-primary"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interests */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-gray-800">
                      Choose Your Interests
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Select topics you enjoy. Choose multiple.
                    </p>
                  </div>

                  <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">
                    {selectedInterests.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {interests.map((interest) => {
                    const Icon = interest.icon;
                    const isSelected = selectedInterests.includes(
                      interest.name,
                    );

                    return (
                      <button
                        key={interest.name}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleInterest(interest.name)}
                        className={`group relative flex min-h-[58px] items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                          isSelected
                            ? "border-primary bg-purple-50 text-primary shadow-sm ring-2 ring-purple-100"
                            : "border-gray-200 bg-white text-gray-600 hover:border-purple-300 hover:bg-purple-50/50"
                        }`}
                      >
                        <Icon
                          size={17}
                          className={
                            isSelected
                              ? "shrink-0 text-primary"
                              : "shrink-0 text-gray-400 group-hover:text-primary"
                          }
                        />

                        <span className="truncate">{interest.name}</span>

                        {isSelected && (
                          <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-primary"
                />

                <label
                  htmlFor="terms"
                  className="text-sm leading-relaxed text-gray-500"
                >
                  I agree to the{" "}
                  <Link
                    to="/terms"
                    className="font-semibold text-primary hover:underline"
                  >
                    Terms and Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/privacy"
                    className="font-semibold text-primary hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </label>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                  {successMessage}

                  <Link to="/login" className="ml-1 font-bold underline">
                    Login here
                  </Link>
                </div>
              )}

              {/* Create Account */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7664e8] via-[#6855dc] to-[#5544c7] py-4 font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/40 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}

                {!isSubmitting && <ArrowRight size={20} />}
              </button>

              {/* Divider */}
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-gray-200" />

                <span className="mx-4 shrink-0 text-xs font-medium uppercase tracking-wider text-gray-400">
                  Or continue with
                </span>

                <div className="flex-grow border-t border-gray-200" />
              </div>

              {/* Google Signup */}
              {/* Google Signup */}
              <GoogleSignInButton
                onSuccess={handleGoogleSignup}
                onError={handleGoogleError}
              />
            </form>

            {/* Login Link */}
            <p className="mt-7 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-primary transition hover:text-primary-hover"
              >
                Login <ArrowRight size={15} className="inline" />
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            Your CircleUp journey starts here.
          </p>
        </div>
      </section>

      {/* RIGHT SIDE - COMMUNITY SHOWCASE */}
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

                <h3 className="mt-1 text-xl font-bold">Find your community</h3>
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
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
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

                    {/* Large Centered Community Icon */}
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
    </div>
  );
}

export default Signup;
