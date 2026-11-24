import { Link } from "react-router-dom";
import { Users, ArrowLeft } from "lucide-react";

interface CommunityPageStateProps {
  isLoading: boolean;
  error: string;
  actionError: string;
}

function CommunityPageState({
  isLoading,
  error,
  actionError,
}: CommunityPageStateProps) {
  if (isLoading) {
    return (
      <div className="min-h-screen bg-app-bg text-text">
        <div className="flex min-h-[70vh] items-center justify-center">
          <p className="text-sm font-medium text-muted">
            Loading community...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app-bg text-text">
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <Users size={36} />
        </div>

        <h1 className="mt-6 text-3xl font-bold">Community Not Found</h1>

        <p className="mt-2 text-sm text-muted">
          {error || "The community you're looking for doesn't exist."}
        </p>

        {actionError && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500">
            {actionError}
          </div>
        )}

        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <ArrowLeft size={17} />
          Back to Explore
        </Link>
      </div>
    </div>
  );
}

export default CommunityPageState;