import { Link } from "react-router-dom";

export default function LoginOptions() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      {/* Remember Me */}
      <label className="flex cursor-pointer items-center gap-2 text-gray-600">
        <input
          type="checkbox"
          name="remember"
          className="h-4 w-4 accent-primary"
        />
        Remember me
      </label>

      {/* Forgot Password */}
      <Link
        to="/forgot-password"
        className="font-semibold text-primary transition hover:text-primary-hover"
      >
        Forgot Password?
      </Link>
    </div>
  );
}