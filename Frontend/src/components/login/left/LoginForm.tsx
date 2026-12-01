import { useState } from "react";
import { Mail, Lock, ArrowRight } from "lucide-react";
import LoginOptions from "./LoginOptions";

interface LoginFormProps {
  isSubmitting: boolean;
  errorMessage: string;
  onSubmit: (email: string, password: string) => void;
}

export default function LoginForm({
  isSubmitting,
  errorMessage,
  onSubmit,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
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

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isSubmitting}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="shrink-0 text-gray-400 transition hover:text-primary disabled:cursor-not-allowed"
          >
            <span className="text-sm font-semibold">
              {showPassword ? "Hide" : "Show"}
            </span>
          </button>
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {errorMessage}
        </div>
      )}

      {/* Login Options */}
      <LoginOptions />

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
  );
}