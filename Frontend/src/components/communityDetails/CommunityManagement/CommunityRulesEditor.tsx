import type { Dispatch, SetStateAction } from "react";

import { ShieldCheck, Trash2, Plus } from "lucide-react";

interface CommunityRulesEditorProps {
  editRules: string[];
  setEditRules: Dispatch<SetStateAction<string[]>>;
  newRule: string;
  setNewRule: (value: string) => void;
  onAddRule: () => void;
  onRemoveRule: (index: number) => void;
}

function CommunityRulesEditor({
  editRules,
  setEditRules,
  newRule,
  setNewRule,
  onAddRule,
  onRemoveRule,
}: CommunityRulesEditorProps) {
  return (
    <div className="border-t border-border pt-7">
      <div className="mb-4 flex items-center gap-2">
        <ShieldCheck size={18} className="text-primary" />
        <h3 className="font-bold">Community Rules</h3>
      </div>

      <div className="space-y-3">
        {editRules.map((rule, index) => (
          <div
            key={index}
            className="flex items-center gap-3 rounded-xl border border-border bg-app-bg p-3"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
              {index + 1}
            </span>

            <input
              value={rule}
              onChange={(event) => {
                const updated = [...editRules];
                updated[index] = event.target.value;
                setEditRules(updated);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none"
            />

            <button
              type="button"
              onClick={() => onRemoveRule(index)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
              aria-label="Remove rule"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        {editRules.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted">
            No community rules added yet.
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={newRule}
          onChange={(event) => setNewRule(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onAddRule();
            }
          }}
          maxLength={150}
          placeholder="Write a new community rule..."
          className="min-w-0 flex-1 rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none focus:border-primary"
        />

        <button
          type="button"
          onClick={onAddRule}
          disabled={!newRule.trim() || editRules.length >= 10}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/30 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          Add Rule
        </button>
      </div>

      <p className="mt-2 text-xs text-muted">
        You can add up to 10 rules.
      </p>
    </div>
  );
}

export default CommunityRulesEditor;