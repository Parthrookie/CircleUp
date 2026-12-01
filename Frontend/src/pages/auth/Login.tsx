import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Orbit, ArrowRight } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import LoginForm from "../../components/login/left/LoginForm";
import LoginSubmit from "../../components/login/left/LoginSubmit";
import LoginCommunityShowcase from "../../components/login/right/LoginCommunityShowcase";

export default function Login() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();

  // Email and Password Login
  const handleSubmit = async (email: string, password: string) => {
    setErrorMessage("");

    try {
      setIsSubmitting(true);

      await login(email.trim().toLowerCase(), password);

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

  // Google Login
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

  // Google Login Error
  const handleGoogleError = () => {
    setErrorMessage(
      "Unable to initialize Google Sign-In. Please try again.",
    );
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
            <LoginForm
              isSubmitting={isSubmitting}
              errorMessage={errorMessage}
              onSubmit={handleSubmit}
            />

            {/* Google Login */}
            <div className="mt-7">
              <LoginSubmit
                onGoogleSuccess={handleGoogleSuccess}
                onGoogleError={handleGoogleError}
              />
            </div>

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

          {/* Footer */}
          <p className="mt-6 text-center text-xs text-gray-400">
            Find your community. Share your world.
          </p>
        </div>
      </section>

      {/* RIGHT SIDE - COMMUNITY SHOWCASE */}
      <LoginCommunityShowcase />
    </div>
  );
}