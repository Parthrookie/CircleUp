import { useState } from "react";
import { Link } from "react-router-dom";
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
} from "lucide-react";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Login functionality will be connected to the backend later.
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* LEFT SIDE - LOGIN FORM */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f0ff] px-6 py-12 sm:px-12 lg:px-16">
        {/* Background Decorations */}
        <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-purple-300/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="pointer-events-none absolute right-20 top-16 h-20 w-20 rounded-full border border-purple-300/30" />

        <div className="relative z-10 w-full max-w-md">
          {/* Logo */}
          <Link to="/" className="mb-12 inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
              <Orbit size={29} />
            </div>

            <span className="text-3xl font-extrabold tracking-tight text-[#17172a]">
              Circle<span className="text-primary">Up</span>
            </span>
          </Link>

          <div className="rounded-3xl border border-white/70 bg-white p-7 shadow-xl shadow-purple-900/10 sm:p-9">
            {/* Heading */}
            <div className="mb-9">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#17172a] sm:text-4xl">
                {" "}
                Welcome Back!
                <span className="text-primary">👋</span>
              </h1>

              <p className="mt-3 text-[15px] leading-relaxed text-gray-500">
                Sign in to continue your journey in amazing communities.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="w-full bg-transparent py-4 text-[15px] text-gray-800 outline-none placeholder:text-gray-400">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                  <Mail size={20} className="text-gray-400" />

                  <input
                    type="email"
                    placeholder="Enter your email"
                    required
                    className="w-full bg-transparent py-4 text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="w-full bg-transparent py-4 text-[15px] text-gray-800 outline-none placeholder:text-gray-400">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition-all duration-200 focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                  <Lock size={20} className="text-gray-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    required
                    className="w-full bg-transparent py-4 text-gray-800 outline-none placeholder:text-gray-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 transition hover:text-primary"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                  <input type="checkbox" className="h-4 w-4 accent-primary" />
                  Remember me
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-primary hover:text-primary-hover"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7664e8] via-[#6855dc] to-[#5544c7] py-4 font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/40 active:translate-y-0"
              >
                Login
                <ArrowRight size={20} />
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-sm text-gray-400">or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-gray-200 py-4 font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <span className="text-xl font-bold text-blue-500">G</span>
              Continue with Google
            </button>

            {/* Signup */}
            <p className="mt-9 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-bold text-primary hover:text-primary-hover"
              >
                Sign Up <ArrowRight size={15} className="inline" />
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE - BRANDING */}
      <section className="relative hidden min-h-screen flex-col items-center justify-center overflow-hidden bg-[#171044] px-10 py-16 text-white lg:flex">
        {/* Background Decorations */}
        <div className="absolute -right-32 top-20 h-80 w-80 rounded-full bg-purple-600/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />

        {/* Branding */}
        <div className="relative z-10 mb-12 text-center">
          <div className="mb-8 flex items-center justify-center gap-4">
            <Orbit size={65} className="text-purple-400" />

            <span className="text-6xl font-extrabold tracking-tight">
              Circle<span className="text-purple-400">Up</span>
            </span>
          </div>

          <h2 className="text-4xl font-extrabold">Find Your People</h2>

          <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-purple-200">
            Join communities, share your interests, and be part of something
            bigger.
          </p>
        </div>

        {/* Community Illustration Area */}
        <div className="relative z-10 mt-8 grid w-full max-w-lg grid-cols-2 gap-5">
          <div className="flex h-36 flex-col items-center justify-center rounded-3xl border border-white/15 bg-gradient-to-br from-white/15 to-white/5 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-purple-300/50 hover:shadow-purple-500/20">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-400/30 to-purple-700/30 shadow-lg shadow-purple-500/10">
              <Gamepad2 size={32} className="text-purple-200" />
            </div>
            <span className="font-semibold">Gaming</span>
          </div>

          <div className="mt-8 flex h-36 flex-col items-center justify-center rounded-3xl border border-pink-300/20 bg-gradient-to-br from-pink-400/20 to-white/5 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-pink-300/50 hover:shadow-pink-500/20">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400/30 to-pink-700/30 shadow-lg shadow-pink-500/10">
              <Palette size={32} className="text-pink-200" />
            </div>
            <span className="font-semibold">Art & Creativity</span>
          </div>

          <div className="-mt-8 flex h-36 flex-col items-center justify-center rounded-3xl border border-blue-300/20 bg-gradient-to-br from-blue-400/20 to-white/5 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-blue-300/50 hover:shadow-blue-500/20">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400/30 to-blue-700/30 shadow-lg shadow-blue-500/10">
              <Code2 size={32} className="text-blue-200" />
            </div>
            <span className="font-semibold">Technology</span>
          </div>

          <div className="flex h-36 flex-col items-center justify-center rounded-3xl border border-yellow-300/20 bg-gradient-to-br from-yellow-400/20 to-white/5 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-yellow-300/50 hover:shadow-yellow-500/20">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400/30 to-yellow-700/30 shadow-lg shadow-yellow-500/10">
              <Music size={32} className="text-yellow-200" />
            </div>
            <span className="font-semibold">Music</span>
          </div>
        </div>

        {/* Bottom Message */}
        <div className="relative z-10 mt-12 flex items-center gap-3 text-purple-200">
          <Users size={20} />
          <span className="text-sm">One platform. Countless connections.</span>
        </div>
      </section>
    </div>
  );
}
