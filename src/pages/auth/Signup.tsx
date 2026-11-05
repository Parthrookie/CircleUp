import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Orbit,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Code2,
  Palette,
  Gamepad2,
  Music,
  BookOpen,
  Camera,
  Dumbbell,
  Film,
} from 'lucide-react'

const interests = [
  { name: 'Technology', icon: Code2 },
  { name: 'Art & Design', icon: Palette },
  { name: 'Gaming', icon: Gamepad2 },
  { name: 'Music', icon: Music },
  { name: 'Books', icon: BookOpen },
  { name: 'Photography', icon: Camera },
  { name: 'Fitness', icon: Dumbbell },
  { name: 'Anime', icon: Film },
]

function Signup() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [selectedInterests, setSelectedInterests] = useState<string[]>([])

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const toggleInterest = (interest: string) => {
    setSelectedInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : [...previous, interest],
    )
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    if (selectedInterests.length === 0) {
      alert('Please select at least one interest.')
      return
    }

    if (!acceptedTerms) {
      alert('Please accept the Terms and Conditions.')
      return
    }

    // Backend signup integration will be added later.
    console.log({
      ...formData,
      interests: selectedInterests,
    })
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* Logo */}
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25">
            <Orbit size={23} />
          </div>

          <span className="text-2xl font-bold tracking-tight text-gray-900">
            Circle<span className="text-violet-600">Up</span>
          </span>
        </Link>

        {/* Signup Card */}
        <div className="rounded-3xl border border-white bg-white p-6 shadow-xl shadow-purple-900/5 sm:p-10">

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Create Your Account
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Join communities, discover interests and find your people.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Personal Information */}
            <div className="grid gap-5 sm:grid-cols-2">

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    placeholder="Enter your name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3 pl-11 pr-12 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-600"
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Confirm Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3 pl-11 pr-12 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-600"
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

            {/* Interests */}
            <div>
              <div className="mb-3">
                <h2 className="text-sm font-semibold text-gray-800">
                  Choose Your Interests
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Select the topics you enjoy. You can choose multiple.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {interests.map((interest) => {
                  const Icon = interest.icon
                  const isSelected = selectedInterests.includes(interest.name)

                  return (
                    <button
                      key={interest.name}
                      type="button"
                      onClick={() => toggleInterest(interest.name)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${
                        isSelected
                          ? 'border-violet-500 bg-violet-50 text-violet-700 ring-2 ring-violet-100'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-violet-300 hover:bg-violet-50/50'
                      }`}
                    >
                      <Icon size={17} />
                      <span>{interest.name}</span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-2 text-xs text-gray-400">
                {selectedInterests.length} interests selected
              </p>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-4 w-4 cursor-pointer accent-violet-600"
              />

              <label
                htmlFor="terms"
                className="text-sm leading-relaxed text-gray-500"
              >
                I agree to the{' '}
                <Link
                  to="/terms"
                  className="font-medium text-violet-600 hover:underline"
                >
                  Terms and Conditions
                </Link>{' '}
                and{' '}
                <Link
                  to="/privacy"
                  className="font-medium text-violet-600 hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Create Account
              <ArrowRight size={18} />
            </button>

          </form>

          {/* Login Link */}
          <p className="mt-7 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-violet-600 hover:text-violet-700"
            >
              Login
            </Link>
          </p>

        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Your CircleUp journey starts here.
        </p>

      </div>
    </div>
  )
}

export default Signup