import GoogleSignInButton from "../../auth/GoogleSignInButton";

interface LoginSubmitProps {
  onGoogleSuccess: (credential: string) => void;
  onGoogleError: () => void;
}

export default function LoginSubmit({
  onGoogleSuccess,
  onGoogleError,
}: LoginSubmitProps) {
  return (
    <div className="space-y-5">
      {/* Divider */}
      <div className="relative flex items-center">
        <div className="flex-grow border-t border-gray-200" />
        <span className="mx-4 flex-shrink-0 text-sm text-gray-400">
          Or continue with
        </span>
        <div className="flex-grow border-t border-gray-200" />
      </div>

      {/* Google Sign In */}
      <GoogleSignInButton
        onSuccess={onGoogleSuccess}
        onError={onGoogleError}
      />
    </div>
  );
}