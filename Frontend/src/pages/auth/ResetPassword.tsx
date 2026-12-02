import { useLayoutEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Orbit,
  LockKeyhole,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'


const API_URL = import.meta.env.VITE_API_URL

function ResetPassword() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const shouldReduceMotion = useReducedMotion()

  // Remove the token from the visible URL while retaining it in this component.
  useLayoutEffect(() => {
    if (token) {
      window.history.replaceState(
        window.history.state,
        document.title,
        '/reset-password'
      )
    }
  }, [token])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!token) {
      setError('Invalid or missing password reset link.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(
        `${API_URL}/auth/reset-password/${encodeURIComponent(token)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ password }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reset password.')
      }

      setSubmitted(true)
    } catch (error) {
      console.error('Reset Password Error:', error)

      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f9ff] px-4 py-12">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-violet-200/40 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-[110px]" />

      <div className="relative z-10 w-full max-w-[460px]">

        {/* Logo */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            to="/login"
            className="mb-9 flex items-center justify-center gap-2.5"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25">
              <Orbit size={24} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight text-gray-900">
              Circle<span className="text-violet-600">Up</span>
            </span>
          </Link>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 25, scale: 0.97 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="overflow-hidden rounded-[2rem] border border-white bg-white p-7 shadow-2xl shadow-violet-900/[0.07] sm:p-10"
        >

          {!submitted ? (
            <>
              {/* Header Icon */}
              <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 text-violet-600 ring-1 ring-violet-100">
                <LockKeyhole size={29} strokeWidth={1.8} />
              </div>

              {/* Heading */}
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-600">
                  <ShieldCheck size={14} />
                  Secure Your Account
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  Reset your password
                </h1>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  Create a new password for your CircleUp account.
                  Choose something strong and secure.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">

                {/* New Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    New Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="password"
                      type="password"
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Minimum 8 characters.
                  </p>
                </div>

                {/* Confirm Password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Confirm New Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                  >
                    {error}
                  </div>
                )}

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={
                    shouldReduceMotion || isSubmitting
                      ? undefined
                      : { y: -2 }
                  }
                  whileTap={
                    shouldReduceMotion || isSubmitting
                      ? undefined
                      : { scale: 0.98 }
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:shadow-xl hover:shadow-violet-500/25 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight size={18} />
                    </>
                  )}
                </motion.button>

              </form>
            </>
          ) : (

            /* Success Screen */
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="py-5 text-center"
            >
              <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-50 to-emerald-100 text-green-600 ring-8 ring-green-50/70">
                <CheckCircle2 size={38} strokeWidth={1.8} />
              </div>

              <div className="mb-3 inline-flex items-center rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                Password Updated
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                All set!
              </h1>

              <p className="mt-4 text-sm leading-6 text-gray-500">
                Your password has been reset successfully.
                You can now sign in to CircleUp using your new password.
              </p>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:shadow-xl"
              >
                Continue to Login
                <ArrowRight size={18} />
              </button>
            </motion.div>
          )}

          {!submitted && (
            <Link
              to="/login"
              className="mt-8 flex items-center justify-center gap-2 border-t border-gray-100 pt-6 text-sm font-semibold text-gray-500 transition hover:text-violet-600"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          )}

        </motion.div>

        {/* Footer */}
        <p className="mt-7 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} CircleUp. Bringing people together.
        </p>

      </div>
    </div>
  )
}

export default ResetPassword