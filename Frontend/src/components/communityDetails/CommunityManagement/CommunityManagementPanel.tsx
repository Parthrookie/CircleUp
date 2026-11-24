import type { Dispatch, SetStateAction } from "react";

import {
    Settings,
    X,
    Edit3,
    Palette,
    CheckCircle2, Trash2, AlertTriangle,
    Save
} from "lucide-react";

import { categories } from "../../../data/communities";
import CommunityRulesEditor from "./CommunityRulesEditor";

interface CommunityManagementPanelProps {
  editName: string;
  setEditName: (value: string) => void;

  editDescription: string;
  setEditDescription: (value: string) => void;

  editCategory: string;
  setEditCategory: (value: string) => void;

  editIcon: string;
  setEditIcon: (value: string) => void;

  editBanner: string;
  setEditBanner: (value: string) => void;

  editRules: string[];
  setEditRules: Dispatch<SetStateAction<string[]>>;

  newRule: string;
  setNewRule: (value: string) => void;

  editError: string;

  onClose: () => void;
  onAddRule: () => void;
  onRemoveRule: (index: number) => void;
  onSave: () => void;
  onDeleteClick: () => void;
}

const COMMUNITY_ICONS = [
  "🌟", "🎌", "💻", "🎨", "🎮",
  "📚", "📸", "💪", "🎧", "🚀",
  "🌍", "⚽", "🍕", "🐱", "🎬",
  "💡", "🌱", "🏆", "🧠", "✨",
];

const BANNER_OPTIONS = [
  "linear-gradient(135deg, #7c3aed, #312e81)",
  "linear-gradient(135deg, #2563eb, #1e3a8a)",
  "linear-gradient(135deg, #db2777, #831843)",
  "linear-gradient(135deg, #059669, #064e3b)",
  "linear-gradient(135deg, #ea580c, #7c2d12)",
  "linear-gradient(135deg, #0891b2, #164e63)",
  "linear-gradient(135deg, #4f46e5, #7e22ce)",
  "linear-gradient(135deg, #be123c, #881337)",
];

function CommunityManagementPanel({
  editName,
  setEditName,
  editDescription,
  setEditDescription,
  editCategory,
  setEditCategory,
  editIcon,
  setEditIcon,
  editBanner,
  setEditBanner,
  editRules,
  setEditRules,
  newRule,
  setNewRule,
  editError,
  onClose,
  onAddRule,
  onRemoveRule,
  onSave,
  onDeleteClick,
}: CommunityManagementPanelProps) {
  return (
    <section className="mt-7 overflow-hidden rounded-3xl border border-primary/20 bg-surface shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Settings size={21} />
          </div>

          <div>
            <h2 className="text-xl font-bold">Community Management</h2>
            <p className="mt-1 text-sm text-muted">
              Customize and manage your community.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center self-end rounded-lg text-muted transition hover:bg-app-bg hover:text-text sm:self-auto"
          aria-label="Close management panel"
        >
          <X size={19} />
        </button>
      </div>

      <div className="space-y-7 p-5 sm:p-7">
        {/* Basic Information */}

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Edit3 size={18} className="text-primary" />
            <h3 className="font-bold">Basic Information</h3>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Community Name
              </label>

              <input
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                maxLength={40}
                className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                placeholder="Enter community name"
              />

              <p className="mt-1 text-right text-xs text-muted">
                {editName.length}/40
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Description
              </label>

              <textarea
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
                maxLength={300}
                rows={3}
                className="w-full resize-none rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                placeholder="Describe your community..."
              />

              <p className="mt-1 text-right text-xs text-muted">
                {editDescription.length}/300
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Category
              </label>

              <select
                value={editCategory}
                onChange={(event) => setEditCategory(event.target.value)}
                className="w-full rounded-xl border border-border bg-app-bg px-4 py-3 text-sm text-text outline-none focus:border-primary"
              >
                {categories
                  .filter((category) => category !== "All")
                  .map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}

                {!categories.includes(editCategory) && (
                  <option value={editCategory}>{editCategory}</option>
                )}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Community Icon
              </label>

              <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-app-bg p-3">
                {COMMUNITY_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setEditIcon(icon)}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl transition ${
                      editIcon === icon
                        ? "bg-primary/15 ring-2 ring-primary"
                        : "hover:bg-primary/10"
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Banner Customization */}

        <div className="border-t border-border pt-7">
          <div className="mb-4 flex items-center gap-2">
            <Palette size={18} className="text-primary" />
            <h3 className="font-bold">Banner Appearance</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BANNER_OPTIONS.map((banner, index) => (
              <button
                key={banner}
                type="button"
                onClick={() => setEditBanner(banner)}
                style={{ background: banner }}
                className={`relative h-20 overflow-hidden rounded-xl transition hover:scale-[1.02] ${
                  editBanner === banner
                    ? "ring-4 ring-primary ring-offset-2 ring-offset-surface"
                    : ""
                }`}
              >
                {editBanner === banner && (
                  <CheckCircle2
                    size={22}
                    className="absolute right-2 top-2 text-white"
                  />
                )}

                <span className="absolute bottom-2 left-3 text-xs font-semibold text-white">
                  Theme {index + 1}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Community Rules */}

    <CommunityRulesEditor
  editRules={editRules}
  setEditRules={setEditRules}
  newRule={newRule}
  setNewRule={setNewRule}
  onAddRule={onAddRule}
  onRemoveRule={onRemoveRule}
/>

        {/* Error Message */}

        {editError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            <AlertTriangle size={17} />
            {editError}
          </div>
        )}

        {/* Save / Cancel */}

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
          <button
            onClick={onClose}
            className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-muted transition hover:bg-app-bg"
          >
            Cancel
          </button>

          <button
            onClick={onSave}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>

        {/* Danger Zone */}

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <Trash2 size={19} />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-red-500">Delete Community</h3>

              <p className="mt-1 text-sm leading-6 text-muted">
                Permanently delete this community and its posts and comments.
                This action cannot be undone.
              </p>

              <button
                onClick={onDeleteClick}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500 hover:text-white"
              >
                <Trash2 size={16} />
                Delete Community
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CommunityManagementPanel;