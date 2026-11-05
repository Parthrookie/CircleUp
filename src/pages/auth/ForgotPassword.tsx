import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Orbit, Mail, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // Password reset API will be connected later.
    setSubmitted(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f9ff] px-4 py-10">

      <div className="w-full max-w-md">

        {/* Logo */}
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25">
            <Orbit size={23} />
          </div>

          <span className="text-2xl font-bold tracking-tight text-gray-900">
            Circle<span className="text-violet-600">Up</span>
          </span>
        </Link>

        {/* Card */}
        <div className="rounded-3xl border border-white bg-white p-7 shadow-xl shadow-purple-900/5 sm:p-9">

          {!submitted ? (
            <>
              {/* Icon */}
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <Mail size={26} />
              </div>

              <h1 className="text-2xl font-bold text-gray-900">
                Forgot Your Password?
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Don't worry! Enter your registered email address and we'll
                help you reset your password.
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">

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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-[#faf9ff] py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  Send Reset Link
                  <ArrowRight size={18} />
                </button>

              </form>
            </>
          ) : (
            /* Confirmation */
            <div className="py-5 text-center">

              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CheckCircle2 size={32} />
              </div>

              <h1 className="text-2xl font-bold text-gray-900">
                Check Your Email!
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                If an account exists for <strong>{email}</strong>, you'll
                receive instructions to reset your password.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 text-sm font-semibold text-violet-600 hover:text-violet-700"
              >
                Try another email
              </button>

            </div>
          )}

          {/* Back to Login */}
          <Link
            to="/login"
            className="mt-7 flex items-center justify-center gap-2 border-t border-gray-100 pt-6 text-sm font-semibold text-gray-600 transition hover:text-violet-600"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>

        </div>

      </div>
    </div>
  )
}

export default ForgotPassword