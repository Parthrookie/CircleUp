import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { motion, useReducedMotion } from "framer-motion";
import {
  Orbit,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Gamepad2,
  Palette,
  Music,
  Code2,
  Users,
  Camera,
  BookOpen,
  Dumbbell,
  Plane,
  Film,
  FlaskConical,
  Coffee,
  Rocket,
  Trophy,
  Laptop,
  Heart,
  type LucideIcon,
} from "lucide-react";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";

interface CommunityCard {
  name: string;
  description: string;
  members: string;
  icon: LucideIcon;
  color: string;
  iconColor: string;
  border: string;
  x: number;
  duration: number;
  delay: number;
  rotation: number;
}

const communities: CommunityCard[] = [
  {
    name: "Gaming Zone",
    description: "Play, compete & connect",
    members: "12.8k members",
    icon: Gamepad2,
    color: "from-purple-400/25 to-purple-700/20",
    iconColor: "text-purple-200",
    border: "border-purple-300/25",
    x: 5,
    duration: 17,
    delay: 0,
    rotation: -5,
  },
  {
    name: "Digital Artists",
    description: "Create something amazing",
    members: "8.4k members",
    icon: Palette,
    color: "from-pink-400/25 to-pink-700/20",
    iconColor: "text-pink-200",
    border: "border-pink-300/25",
    x: 54,
    duration: 20,
    delay: 2,
    rotation: 4,
  },
  {
    name: "Music Lovers",
    description: "Discover your next favourite",
    members: "15.2k members",
    icon: Music,
    color: "from-yellow-400/25 to-orange-600/20",
    iconColor: "text-yellow-200",
    border: "border-yellow-300/25",
    x: 28,
    duration: 19,
    delay: 4,
    rotation: -3,
  },
  {
    name: "Code Together",
    description: "Build, learn & innovate",
    members: "9.6k members",
    icon: Code2,
    color: "from-blue-400/25 to-blue-700/20",
    iconColor: "text-blue-200",
    border: "border-blue-300/25",
    x: 70,
    duration: 18,
    delay: 1,
    rotation: 5,
  },
  {
    name: "Photography",
    description: "Capture the little things",
    members: "6.7k members",
    icon: Camera,
    color: "from-cyan-400/25 to-cyan-700/20",
    iconColor: "text-cyan-200",
    border: "border-cyan-300/25",
    x: 10,
    duration: 21,
    delay: 7,
    rotation: 3,
  },
  {
    name: "Bookworms",
    description: "Stories bring us together",
    members: "5.3k members",
    icon: BookOpen,
    color: "from-amber-400/25 to-amber-700/20",
    iconColor: "text-amber-200",
    border: "border-amber-300/25",
    x: 57,
    duration: 18,
    delay: 5,
    rotation: -4,
  },
  {
    name: "Fitness Club",
    description: "Stronger, every day",
    members: "11.1k members",
    icon: Dumbbell,
    color: "from-green-400/25 to-green-700/20",
    iconColor: "text-green-200",
    border: "border-green-300/25",
    x: 32,
    duration: 20,
    delay: 9,
    rotation: 4,
  },
  {
    name: "Travel Diaries",
    description: "Explore the unknown",
    members: "7.9k members",
    icon: Plane,
    color: "from-sky-400/25 to-sky-700/20",
    iconColor: "text-sky-200",
    border: "border-sky-300/25",
    x: 72,
    duration: 19,
    delay: 6,
    rotation: -5,
  },
  {
    name: "Movie Buffs",
    description: "For the love of cinema",
    members: "13.5k members",
    icon: Film,
    color: "from-red-400/25 to-red-700/20",
    iconColor: "text-red-200",
    border: "border-red-300/25",
    x: 7,
    duration: 18,
    delay: 11,
    rotation: 4,
  },
  {
    name: "Science Hub",
    description: "Stay curious, always",
    members: "4.8k members",
    icon: FlaskConical,
    color: "from-teal-400/25 to-teal-700/20",
    iconColor: "text-teal-200",
    border: "border-teal-300/25",
    x: 55,
    duration: 22,
    delay: 10,
    rotation: -3,
  },
  {
    name: "Coffee Talks",
    description: "Good coffee, great people",
    members: "3.9k members",
    icon: Coffee,
    color: "from-orange-400/25 to-orange-700/20",
    iconColor: "text-orange-200",
    border: "border-orange-300/25",
    x: 30,
    duration: 19,
    delay: 13,
    rotation: 5,
  },
  {
    name: "Startup Circle",
    description: "Ideas into reality",
    members: "6.2k members",
    icon: Rocket,
    color: "from-violet-400/25 to-violet-700/20",
    iconColor: "text-violet-200",
    border: "border-violet-300/25",
    x: 73,
    duration: 21,
    delay: 12,
    rotation: -4,
  },
  {
    name: "Sports Arena",
    description: "Passion beyond the game",
    members: "10.4k members",
    icon: Trophy,
    color: "from-yellow-400/25 to-yellow-700/20",
    iconColor: "text-yellow-200",
    border: "border-yellow-300/25",
    x: 8,
    duration: 20,
    delay: 15,
    rotation: -5,
  },
  {
    name: "Tech Explorers",
    description: "Everything about technology",
    members: "8.1k members",
    icon: Laptop,
    color: "from-indigo-400/25 to-indigo-700/20",
    iconColor: "text-indigo-200",
    border: "border-indigo-300/25",
    x: 56,
    duration: 18,
    delay: 14,
    rotation: 3,
  },
  {
    name: "Kindness Corner",
    description: "Spread positivity",
    members: "4.5k members",
    icon: Heart,
    color: "from-rose-400/25 to-rose-700/20",
    iconColor: "text-rose-200",
    border: "border-rose-300/25",
    x: 31,
    duration: 22,
    delay: 17,
    rotation: -4,
  },
  {
    name: "Community Hub",
    description: "Meet people like you",
    members: "18.6k members",
    icon: Users,
    color: "from-fuchsia-400/25 to-fuchsia-700/20",
    iconColor: "text-fuchsia-200",
    border: "border-fuchsia-300/25",
    x: 72,
    duration: 19,
    delay: 16,
    rotation: 5,
  },
];

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const shouldReduceMotion = useReducedMotion();

  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");

    try {
      setIsSubmitting(true);

      await login(email.trim().toLowerCase(), password);

      // Login successful
      navigate("/");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential: string) => {
  setErrorMessage("");

  try {
    setIsSubmitting(true);

    await googleLogin(credential);

    navigate("/");
  } catch (error) {
    setErrorMessage(
      error instanceof Error
        ? error.message
        : "Google login failed. Please try again.",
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
      {/* LEFT SIDE - LOGIN FORM */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f0ff] px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
        {/* Background Decorations */}
        <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-purple-300/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="pointer-events-none absolute right-20 top-16 h-20 w-20 rounded-full border border-purple-300/30" />

        <div className="relative z-10 w-full max-w-xl">
          {/* Logo */}
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-3 sm:mb-12"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-purple-500/20">
              <Orbit size={29} />
            </div>

            <span className="text-3xl font-extrabold tracking-tight text-[#17172a]">
              Circle<span className="text-primary">Up</span>
            </span>
          </Link>

          {/* Login Card */}
          <div className="rounded-3xl border border-white/70 bg-white p-6 shadow-xl shadow-purple-900/10 sm:p-9 lg:p-10">
            {/* Heading */}
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#17172a] sm:text-4xl">
                Welcome Back! <span className="inline-block">👋</span>
              </h1>

              <p className="mt-3 text-[15px] leading-relaxed text-gray-500">
                Sign in to continue your journey in amazing communities.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                  <Mail size={20} className="shrink-0 text-gray-400" />

                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting}
                    className="w-full min-w-0 bg-transparent py-4 text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                  <Lock size={20} className="shrink-0 text-gray-400" />

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    value={password}
                    disabled={isSubmitting}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-w-0 bg-transparent py-4 text-gray-800 outline-none placeholder:text-gray-400"
                  />

                 
                </div>
              </div>
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {errorMessage}
                </div>
              )}

              {/* Remember Me & Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                  <input
                    type="checkbox"
                    name="remember"
                    className="h-4 w-4 accent-primary"
                  />
                  Remember me
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-primary transition hover:text-primary-hover"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Login Button */}
               <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7664e8] via-[#6855dc] to-[#5544c7] py-4 font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/40 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Logging in...
                      </>
                    ) : (
                      <>
                        Login
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-sm text-gray-400">or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Login */}
           {/* Google Login */}
<GoogleSignInButton
  onSuccess={handleGoogleSuccess}
  onError={handleGoogleError}
/>

            {/* Signup */}
            <p className="mt-8 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-bold text-primary hover:text-primary-hover"
              >
                Sign Up <ArrowRight size={15} className="inline" />
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            Find your community. Share your world.
          </p>
        </div>
      </section>

      {/* RIGHT SIDE - ANIMATED COMMUNITY SHOWCASE */}
      {/* RIGHT SIDE - FULL BACKGROUND COMMUNITY ANIMATION */}
      {/* RIGHT SIDE - CIRCLEUP COMMUNITY SHOWCASE */}
      <section className="relative hidden min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#171044] via-[#21145c] to-[#171044] px-8 py-12 text-white lg:flex xl:px-12">
        {/* Ambient Background Lighting */}
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[110px]" />

        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-500/25 blur-[110px]" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-[130px]" />

        {/* Subtle Background Dots */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />

        {/* Main Content */}
        <div className="relative z-10 w-full max-w-xl">
          {/* Branding */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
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
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-7"
          >
            {/* Dashboard Header */}
            <div className="mb-6 flex items-center justify-between">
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

            {/* Featured Communities */}
            <div className="grid grid-cols-2 gap-4">
              {communities.slice(0, 4).map((community, index) => {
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
                      shouldReduceMotion ? undefined : { y: -5, scale: 1.025 }
                    }
                    className={`relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-2xl border ${community.border} bg-gradient-to-br ${community.color} p-4 shadow-lg shadow-black/10`}
                  >
                    {/* Decorative Glow */}
                    <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 blur-2xl" />

                    <div className="relative z-10 flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                        <Icon size={25} className={community.iconColor} />
                      </div>
                    </div>

                    <div className="relative z-10 mt-5">
                      <h4 className="text-sm font-bold">{community.name}</h4>

                      <p className="mt-1 text-[11px] text-white/65">
                        {community.members}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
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
