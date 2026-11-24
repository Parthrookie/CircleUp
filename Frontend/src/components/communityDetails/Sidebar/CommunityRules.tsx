import { ShieldCheck } from "lucide-react";

interface CommunityRulesProps {
  rules?: string[];
}

function CommunityRules({ rules }: CommunityRulesProps) {
  if (!rules || rules.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck size={19} />
        </div>

        <h3 className="text-lg font-bold">Community Rules</h3>
      </div>

      <ol className="mt-5 space-y-4">
        {rules.map((rule, index) => (
          <li
            key={index}
            className="flex gap-3 text-sm leading-relaxed text-muted"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
              {index + 1}
            </span>

            <span>{rule}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default CommunityRules;