import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import { ArrowRight, Orbit } from "lucide-react";

import SignupInterests from "../../components/signup/left/SignupInterests";
import SignupPersonalInformation from "../../components/signup/left/SignupPersonalInformation";
import SignupSubmit from "../../components/signup/left/SignupSubmit";
import SignupTerms from "../../components/signup/left/SignupTerms";
import SignupCommunityShowcase from "../../components/signup/right/SignupCommunityShowcase";

function Signup() {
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
              <SignupPersonalInformation
                formData={formData}
                setFormData={setFormData}
              />

              {/* Interests */}
              <SignupInterests
                selectedInterests={selectedInterests}
                toggleInterest={toggleInterest}
              />

              {/* Terms */}
              <SignupTerms
                acceptedTerms={acceptedTerms}
                setAcceptedTerms={setAcceptedTerms}
              />

              <SignupSubmit
                errorMessage={errorMessage}
                successMessage={successMessage}
                isSubmitting={isSubmitting}
                onGoogleSignup={handleGoogleSignup}
                onGoogleError={handleGoogleError}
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
      <SignupCommunityShowcase />
    </div>
  );
}

export default Signup;
