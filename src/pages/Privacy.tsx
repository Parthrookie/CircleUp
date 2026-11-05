import { Link } from 'react-router-dom'
import { Orbit, ArrowLeft, LockKeyhole } from 'lucide-react'

function Privacy() {
  const sections = [
    {
      title: '1. Information We Collect',
      content:
        'CircleUp may collect information such as your name, email address, profile details, interests and content you share. We may also collect basic technical information required to operate the platform.',
    },
    {
      title: '2. How We Use Your Information',
      content:
        'Information is used to create and manage accounts, recommend relevant communities, personalize your experience, enable interactions and improve the platform.',
    },
    {
      title: '3. Profile and Community Information',
      content:
        'Your profile information and content shared in public communities may be visible to other users. Avoid sharing sensitive personal information in public posts or discussions.',
    },
    {
      title: '4. Data Storage and Security',
      content:
        'CircleUp aims to protect user information through appropriate technical and organizational security measures. However, no online platform can guarantee absolute security.',
    },
    {
      title: '5. Cookies and Local Storage',
      content:
        'CircleUp may use browser storage and similar technologies to remember preferences, maintain sessions and improve the user experience.',
    },
    {
      title: '6. Third-Party Services',
      content:
        'The platform may use third-party services for hosting, authentication, file storage and other technical operations. Such services may process information as necessary to provide their functionality.',
    },
    {
      title: '7. Sharing of Information',
      content:
        'CircleUp does not intend to sell personal information. Information may be shared when necessary to operate the platform, comply with applicable laws or protect users and the platform.',
    },
    {
      title: '8. User Privacy Rights',
      content:
        'Users should be able to request access to, correction of or deletion of their personal information, subject to applicable laws and technical requirements. These features will be supported as the platform develops.',
    },
    {
      title: '9. Changes to This Policy',
      content:
        'This Privacy Policy may be updated as CircleUp introduces new features or changes its data practices. Updated versions will be published on this page.',
    },
    {
      title: '10. Contact Us',
      content:
        'If you have questions about this Privacy Policy or how your information is handled, please contact the CircleUp team through the platform.',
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

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-5 py-12">

        {/* Title */}
        <div className="mb-10 text-center">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <LockKeyhole size={32} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Your privacy matters. Learn how CircleUp collects, uses and
            protects information when you use our platform.
          </p>

          <p className="mt-3 text-xs text-gray-400">
            Last updated: November 2026
          </p>

        </div>

        {/* Introduction */}
        <section className="mb-6 rounded-2xl border border-violet-100 bg-violet-50/70 p-6">

          <h2 className="mb-2 font-bold text-gray-900">
            Your Privacy Matters to Us
          </h2>

          <p className="text-sm leading-7 text-gray-600">
            CircleUp is designed to connect people through shared interests.
            This Privacy Policy explains what information may be collected
            and how it may be used when you interact with our platform.
          </p>

        </section>

        {/* Policy Sections */}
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

export default Privacy