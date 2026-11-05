
import { Link } from 'react-router-dom'
import { Orbit, ArrowLeft, ShieldCheck } from 'lucide-react'

function Terms() {
  const sections = [
    {
      title: '1. Acceptance of Terms',
      content:
        'By accessing or using CircleUp, you agree to follow these Terms and Conditions. If you do not agree with these terms, please do not use our platform.',
    },
    {
      title: '2. User Accounts',
      content:
        'Users are responsible for providing accurate information when creating an account. You are responsible for maintaining the confidentiality of your login credentials and for activities performed through your account.',
    },
    {
      title: '3. Community Guidelines',
      content:
        'CircleUp encourages respectful discussions and meaningful connections. Users must treat others with respect, avoid harassment, hate speech, bullying, discrimination and abusive behaviour.',
    },
    {
      title: '4. Acceptable Use',
      content:
        'Users must not use CircleUp to distribute harmful content, spam, misleading information, malicious software or illegal material. Activities that disrupt the platform or negatively affect other users are prohibited.',
    },
    {
      title: '5. User-Generated Content',
      content:
        'Users retain ownership of the content they create and share. By posting content on CircleUp, you grant the platform permission to display and distribute that content as necessary to provide its services.',
    },
    {
      title: '6. Privacy and Data',
      content:
        'CircleUp may collect information required to operate and improve the platform. Personal information should be handled according to our Privacy Policy.',
    },
    {
      title: '7. Account Suspension and Termination',
      content:
        'CircleUp reserves the right to restrict, suspend or terminate accounts that violate these terms or negatively affect the safety and experience of the community.',
    },
    {
      title: '8. Changes to Terms',
      content:
        'CircleUp may update these Terms and Conditions when necessary. Continued use of the platform after changes are published indicates acceptance of the updated terms.',
    },
    {
      title: '9. Contact',
      content:
        'If you have questions or concerns regarding these Terms and Conditions, you can contact the CircleUp team through the platform.',
    },
  ]

  return (
    <div className="min-h-screen bg-[#f8f9ff]">

      {/* Header */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
              <Orbit size={22} />
            </div>

            <span className="text-xl font-bold text-gray-900">
              Circle<span className="text-violet-600">Up</span>
            </span>
          </Link>

          <Link
            to="/signup"
            className="text-sm font-semibold text-violet-600 hover:text-violet-700"
          >
            Back to Signup
          </Link>

        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-4xl px-5 py-12">

        {/* Title */}
        <div className="mb-10 text-center">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <ShieldCheck size={32} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Terms & Conditions
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Please read these terms carefully before using CircleUp and
            becoming part of our community.
          </p>

          <p className="mt-3 text-xs text-gray-400">
            Last updated: November 2026
          </p>

        </div>

        {/* Introduction */}
        <section className="mb-6 rounded-2xl border border-violet-100 bg-violet-50/70 p-6">
          <h2 className="mb-2 font-bold text-gray-900">
            Welcome to CircleUp!
          </h2>

          <p className="text-sm leading-7 text-gray-600">
            CircleUp is a community platform designed to help people connect
            through shared interests, exchange ideas and participate in
            meaningful discussions. These terms explain the responsibilities
            and expectations of everyone using the platform.
          </p>
        </section>

        {/* Terms Sections */}
        <div className="space-y-5">

          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <h2 className="mb-3 text-lg font-bold text-gray-900">
                {section.title}
              </h2>

              <p className="text-sm leading-7 text-gray-600">
                {section.content}
              </p>
            </section>
          ))}

        </div>

        {/* Footer */}
        <div className="mt-10 flex flex-col items-center gap-4">

          <Link
            to="/signup"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5"
          >
            <ArrowLeft size={16} />
            Back to Signup
          </Link>

          <p className="text-xs text-gray-400">
            © 2026 CircleUp. All rights reserved.
          </p>

        </div>

      </main>
    </div>
  )
}

export default Terms