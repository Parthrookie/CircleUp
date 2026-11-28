import type { Dispatch, SetStateAction } from "react";
import { ShieldCheck, Globe2, Lock, Info } from "lucide-react";

interface CommunityPrivacyProps {
  privacy: "public" | "private";
  setPrivacy: Dispatch<SetStateAction<"public" | "private">>;
}

function CommunityPrivacy({
  privacy,
  setPrivacy,
}: CommunityPrivacyProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck size={21} />
        </div>

        <div>
          <h2 className="text-lg font-bold">Community Privacy</h2>

          <p className="text-sm text-muted">
            Decide how people can access your community.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Public */}
        <button
          type="button"
          onClick={() => setPrivacy("public")}
          aria-pressed={privacy === "public"}
          className={`rounded-2xl border p-5 text-left transition-all duration-200 ${
            privacy === "public"
              ? "border-primary bg-primary/5 ring-2 ring-primary/20"
              : "border-border bg-app-bg hover:border-primary/40"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <Globe2 size={25} className="text-primary" />

            {privacy === "public" && (
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                Selected
              </span>
            )}
          </div>

          <h3 className="font-bold">Public Community</h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            Anyone can discover, view posts, and join your community.
          </p>
        </button>

        {/* Private */}
        <button
          type="button"
          onClick={() => setPrivacy("private")}
          aria-pressed={privacy === "private"}
          className={`rounded-2xl border p-5 text-left transition-all duration-200 ${
            privacy === "private"
              ? "border-primary bg-primary/5 ring-2 ring-primary/20"
              : "border-border bg-app-bg hover:border-primary/40"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <Lock size={25} className="text-primary" />

            {privacy === "private" && (
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                Selected
              </span>
            )}
          </div>

          <h3 className="font-bold">Private Community</h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            Only approved members can view posts and participate. Membership
            requires approval.
          </p>
        </button>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl bg-primary/5 p-4">
        <Info size={18} className="mt-0.5 shrink-0 text-primary" />

        <p className="text-xs leading-6 text-muted">
          {privacy === "public"
            ? "Public communities are discoverable by everyone. Members can join without waiting for approval."
            : "Private communities are discoverable, but users must request membership. Only approved members can access community posts."}
        </p>
      </div>
    </section>
  );
}

export default CommunityPrivacy;