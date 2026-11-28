import { useState, type Dispatch, type SetStateAction } from "react";
import { ShieldCheck, Trash2, Plus } from "lucide-react";

import { inputClass } from "./createCommunityStyles";

interface CommunityRulesProps {
  rules: string[];
  setRules: Dispatch<SetStateAction<string[]>>;
}

function CommunityRules({ rules, setRules }: CommunityRulesProps) {
  const [newRule, setNewRule] = useState("");

  const handleAddRule = () => {
    const trimmedRule = newRule.trim();

    if (!trimmedRule) return;
    if (rules.length >= 10) return;
    if (trimmedRule.length > 120) return;

    setRules((previous) => [...previous, trimmedRule]);
    setNewRule("");
  };

  const handleRemoveRule = (index: number) => {
    setRules((previous) =>
      previous.filter((_, ruleIndex) => ruleIndex !== index),
    );
  };

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck size={21} />
        </div>

        <div>
          <h2 className="text-lg font-bold">Community Rules</h2>

          <p className="text-sm text-muted">
            Set expectations for your members.
          </p>
        </div>
      </div>

      {/* Existing Rules */}
      <div className="space-y-3">
        {rules.length > 0 ? (
          rules.map((rule, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-xl border border-border bg-app-bg p-3"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>

              <p className="min-w-0 flex-1 break-words text-sm text-text">
                {rule}
              </p>

              <button
                type="button"
                onClick={() => handleRemoveRule(index)}
                aria-label={`Remove rule ${index + 1}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
            <ShieldCheck size={25} className="mx-auto text-muted" />

            <p className="mt-2 text-sm font-semibold">
              No rules added yet
            </p>

            <p className="mt-1 text-xs text-muted">
              Add some guidelines for your community members.
            </p>
          </div>
        )}
      </div>

      {/* Add Rule */}
      <div className="mt-5">
        <label
          htmlFor="newRule"
          className="mb-2 block text-sm font-semibold"
        >
          Add a Rule
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="newRule"
            type="text"
            value={newRule}
            onChange={(event) => setNewRule(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAddRule();
              }
            }}
            placeholder="e.g. Be respectful to everyone..."
            maxLength={120}
            className={inputClass}
          />

          <button
            type="button"
            onClick={handleAddRule}
            disabled={
              !newRule.trim() ||
              rules.length >= 10 ||
              newRule.trim().length > 120
            }
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Add Rule
          </button>
        </div>

        <p className="mt-2 text-xs text-muted">
          You can add up to 10 rules. Each rule can contain up to 120
          characters.
        </p>
      </div>
    </section>
  );
}

export default CommunityRules;