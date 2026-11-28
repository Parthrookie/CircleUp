import { Link } from "react-router-dom";

interface SignupTermsProps {
  acceptedTerms: boolean;
  setAcceptedTerms: React.Dispatch<React.SetStateAction<boolean>>;
}

const SignupTerms = ({
  acceptedTerms,
  setAcceptedTerms,
}: SignupTermsProps) => {
  return (
    <div className="flex items-start gap-3">
      <input
        id="signup-terms"
        type="checkbox"
        checked={acceptedTerms}
        onChange={(e) => setAcceptedTerms(e.target.checked)}
        className="mt-1 h-4 w-4 cursor-pointer accent-violet-600"
      />

      <label
        htmlFor="signup-terms"
        className="text-sm leading-relaxed text-gray-600"
      >
        I agree to the{" "}
        <Link
          to="/terms"
          className="font-semibold text-violet-600 hover:underline"
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          to="/privacy"
          className="font-semibold text-violet-600 hover:underline"
        >
          Privacy Policy
        </Link>
        .
      </label>
    </div>
  );
};

export default SignupTerms;