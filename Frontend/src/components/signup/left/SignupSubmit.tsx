import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import GoogleSignInButton from "../../auth/GoogleSignInButton";

interface SignupSubmitProps {
  errorMessage: string;
  successMessage: string;
  isSubmitting: boolean;
  onGoogleSignup: (credential: string) => void;
  onGoogleError: () => void;
}

const SignupSubmit = ({
  errorMessage,
  successMessage,
  isSubmitting,
  onGoogleSignup,
  onGoogleError,
}: SignupSubmitProps) => {
  return (
    <>
      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {errorMessage}
        </div>
      )}

      {/* Success Message */}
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
      <GoogleSignInButton
        onSuccess={onGoogleSignup}
        onError={onGoogleError}
      />
    </>
  );
};

export default SignupSubmit;