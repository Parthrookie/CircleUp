import { ArrowRight, Check } from "lucide-react";

interface CreateCommunitySubmitProps {
  message: string;
  createdCommunityId: string | null;
  submitError: string;
  isSubmitting: boolean;
}

function CreateCommunitySubmit({
  message,
  createdCommunityId,
  submitError,
  isSubmitting,
}: CreateCommunitySubmitProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      {message && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4"
        >
          <div className="flex items-start gap-3">
            <Check size={19} className="mt-0.5 shrink-0 text-green-500" />

            <div>
              <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                Community Created!
              </p>

              <p className="mt-1 text-sm leading-6 text-green-600 dark:text-green-400">
                {message}
              </p>

              {createdCommunityId !== null && (
                <p className="mt-2 text-xs text-green-600 dark:text-green-400">
                  Community ID: {createdCommunityId}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
        >
          {submitError}
        </div>
      )}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-bold">Ready to build your community?</h3>

          <p className="mt-1 text-sm text-muted">
            Review your details before continuing.
          </p>
        </div>

        <button
          type="submit"
          disabled={createdCommunityId !== null || isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
        >
          {createdCommunityId !== null ? (
            <>
              <Check size={17} />
              Community Created
            </>
          ) : isSubmitting ? (
            <>Creating...</>
          ) : (
            <>
              Create Community
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </div>
    </section>
  );
}

export default CreateCommunitySubmit;