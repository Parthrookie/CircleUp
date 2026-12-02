import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Orbit,
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'


const API_URL = import.meta.env.VITE_API_URL

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const shouldReduceMotion = useReducedMotion()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to process your request. Please try again.'
        )
      }

      setSubmitted(true)
    } catch (error) {
      console.error('Forgot Password Error:', error)

      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleTryAnotherEmail = () => {
    setSubmitted(false)
    setEmail('')
    setError('')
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
            to="/"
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
                <Mail size={29} strokeWidth={1.8} />
              </div>

              {/* Heading */}
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-600">
                  <ShieldCheck size={14} />
                  Account Recovery
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  Forgot your password?
                </h1>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  It happens! Enter the email address associated with your
                  account, and we'll help you get back into your community.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email Address
                  </label>

                  <div className="group relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition group-focus-within:text-violet-600"
                    />

                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value)
                        setError('')
                      }}
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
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
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight size={18} />
                    </>
                  )}
                </motion.button>

              </form>

              {/* Helpful Note */}
              <div className="mt-6 rounded-xl bg-gray-50 p-4">
                <p className="text-xs leading-5 text-gray-500">
                  <span className="font-semibold text-gray-700">
                    Remember your password?
                  </span>{' '}
                  You can return to the login page and sign in normally.
                </p>
              </div>
            </>
          ) : (

            /* Confirmation Screen */
            <motion.div
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="py-5 text-center"
            >
              <div className="relative mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-50 to-emerald-100 text-green-600 ring-8 ring-green-50/70">
                <CheckCircle2 size={38} strokeWidth={1.8} />
              </div>

              <div className="mb-3 inline-flex items-center rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                Request Submitted
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                Check your email!
              </h1>

              <p className="mt-4 text-sm leading-6 text-gray-500">
                If an account exists for
                <br />
                <strong className="break-all text-gray-800">
                  {email}
                </strong>
                <br />
                you'll receive instructions to reset your password.
              </p>

              <div className="mt-7 rounded-xl border border-gray-100 bg-gray-50 p-4 text-left">
                <p className="text-xs leading-5 text-gray-500">
                  Don't see an email? Check your spam folder or try another
                  email address.
                </p>
              </div>

              <button
                type="button"
                onClick={handleTryAnotherEmail}
                className="mt-6 text-sm font-semibold text-violet-600 transition hover:text-violet-800"
              >
                Try another email
              </button>
            </motion.div>
          )}

          {/* Back to Login */}
          <Link
            to="/login"
            className="mt-8 flex items-center justify-center gap-2 border-t border-gray-100 pt-6 text-sm font-semibold text-gray-500 transition hover:text-violet-600"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>

        </motion.div>

        {/* Footer */}
        <p className="mt-7 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} CircleUp. Bringing people together.
        </p>

      </div>
    </div>
  )
}

export default ForgotPassword