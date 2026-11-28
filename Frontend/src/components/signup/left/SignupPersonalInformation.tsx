import { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";

interface SignupPersonalInformationProps {
  formData: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  setFormData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      email: string;
      password: string;
      confirmPassword: string;
    }>
  >;
}

const SignupPersonalInformation = ({
  formData,
  setFormData,
}: SignupPersonalInformationProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const inputWrapper =
    "flex items-center gap-3 rounded-2xl border border-[#e7e1f5] bg-[#faf9ff] px-4 transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-primary/10";

  const inputClass =
    "w-full min-w-0 bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <div>
      <h3 className="mb-4 text-base font-bold text-gray-800">
        Personal Information
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label htmlFor="signup-name" className={labelClass}>
            Full Name
          </label>

          <div className={inputWrapper}>
            <User size={18} className="shrink-0 text-gray-400" />

            <input
              id="signup-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="signup-email" className={labelClass}>
            Email Address
          </label>

          <div className={inputWrapper}>
            <Mail size={18} className="shrink-0 text-gray-400" />

            <input
              id="signup-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="signup-password" className={labelClass}>
            Password
          </label>

          <div className={inputWrapper}>
            <Lock size={18} className="shrink-0 text-gray-400" />

            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="shrink-0 text-gray-400 transition hover:text-violet-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <p className="mt-1.5 text-xs text-gray-400">
            Use at least 8 characters.
          </p>
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="signup-confirm-password" className={labelClass}>
            Confirm Password
          </label>

          <div className={inputWrapper}>
            <Lock size={18} className="shrink-0 text-gray-400" />

            <input
              id="signup-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="shrink-0 text-gray-400 transition hover:text-violet-600"
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPersonalInformation;