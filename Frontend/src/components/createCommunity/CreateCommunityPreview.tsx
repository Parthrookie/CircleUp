import {
  Eye,
  Users,
  Globe2,
  Lock,
  Info,
  Check,
} from "lucide-react";

interface CreateCommunityPreviewProps {
  name: string;
  category: string;
  privacy: "public" | "private";
  description: string;
  icon: string;
  banner: string;
  rules: string[];
}

function CreateCommunityPreview({
  name,
  category,
  privacy,
  description,
  icon,
  banner,
  rules,
}: CreateCommunityPreviewProps) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-24">
      {/* Live Preview */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        {/* Preview Header */}
        <div className="flex items-center gap-2 border-b border-border p-5">
          <Eye size={19} className="text-primary" />

          <div>
            <h2 className="font-bold">Live Preview</h2>

            <p className="text-xs text-muted">
              See how your community will look.
            </p>
          </div>
        </div>

        {/* Banner Preview */}
        <div
          className="relative flex h-36 items-center justify-center overflow-hidden"
          style={{ background: banner }}
        >
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[25px] border-white/10" />

          <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

          <span className="relative z-10 text-6xl drop-shadow-lg">
            {icon}
          </span>
        </div>

        {/* Community Details */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="break-words text-xl font-extrabold tracking-tight">
                {name.trim() || "Your Community"}
              </h3>

              <p className="mt-1 text-xs font-medium text-primary">
                {category || "Community Category"}
              </p>
            </div>

            <span className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary">
              {privacy === "public" ? "Public" : "Private"}
            </span>
          </div>

          <p className="mt-4 min-h-20 break-words text-sm leading-6 text-muted">
            {description.trim() ||
              "Your community description will appear here. Tell people what makes your community special."}
          </p>

          {/* Preview Stats */}
          <div className="mt-5 flex items-center gap-4 border-y border-border py-4">
            <div className="flex items-center gap-2 text-muted">
              <Users size={16} />

              <span className="text-xs font-semibold">1 member</span>
            </div>

            <div className="flex items-center gap-2 text-muted">
              {privacy === "public" ? (
                <Globe2 size={16} />
              ) : (
                <Lock size={16} />
              )}

              <span className="text-xs font-semibold">
                {privacy === "public"
                  ? "Open to all"
                  : "Approval required"}
              </span>
            </div>
          </div>

          {/* Preview Rules */}
          <div className="mt-5">
            <h4 className="text-sm font-bold">Community Rules</h4>

            {rules.length > 0 ? (
              <div className="mt-3 space-y-3">
                {rules.slice(0, 4).map((rule, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[10px] font-bold text-primary">
                      {index + 1}
                    </span>

                    <p className="text-xs leading-5 text-muted">{rule}</p>
                  </div>
                ))}

                {rules.length > 4 && (
                  <p className="text-xs font-semibold text-primary">
                    +{rules.length - 4} more rules
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs text-muted">
                No community rules added.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Helpful Information */}
      <section className="rounded-2xl border border-primary/10 bg-primary/5 p-5">
        <div className="flex items-center gap-2">
          <Info size={17} className="text-primary" />

          <h3 className="text-sm font-bold">Before You Create</h3>
        </div>

        <ul className="mt-4 space-y-3 text-xs leading-5 text-muted">
          <li className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-primary" />
            Choose a clear and memorable community name.
          </li>

          <li className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-primary" />
            Write a description that explains your community's purpose.
          </li>

          <li className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-primary" />
            Set rules to encourage a friendly environment.
          </li>

          <li className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-primary" />
            Select privacy settings that suit your community.
          </li>
        </ul>
      </section>
    </aside>
  );
}

export default CreateCommunityPreview;