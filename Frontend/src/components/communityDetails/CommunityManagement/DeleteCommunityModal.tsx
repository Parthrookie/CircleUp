import { AlertTriangle } from "lucide-react";

interface DeleteCommunityModalProps {
  communityName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

function DeleteCommunityModal({
  communityName,
  onCancel,
  onConfirm,
}: DeleteCommunityModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
          <AlertTriangle size={27} />
        </div>

        <h2 className="mt-5 text-center text-xl font-bold">
          Delete this community?
        </h2>

        <p className="mt-3 text-center text-sm leading-6 text-muted">
          Are you sure you want to permanently delete{" "}
          <strong className="text-text">{communityName}</strong>? Its posts and
          comments will also be removed.
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted transition hover:bg-app-bg"
          >
            Keep Community
          </button>

          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteCommunityModal;