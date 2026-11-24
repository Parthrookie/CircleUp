import {
  ShieldCheck,
  Send,
  CheckCircle2,
  Plus,
} from "lucide-react";

interface CommunityMembershipProps {
  isPrivate: boolean | undefined;
  joined: boolean;
  isOwner: boolean;
  existingRequest: boolean;
  isProcessingMembership: boolean;
  onMembershipClick: () => void;
}

function CommunityMembership({
  isPrivate,
  joined,
  isOwner,
  existingRequest,
  isProcessingMembership,
  onMembershipClick,
}: CommunityMembershipProps) {
  return (
    <>
      {joined ? (
        <>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
            <ShieldCheck size={18} />
            Joined Community
          </div>

          {!isOwner && (
            <button
              onClick={onMembershipClick}
              disabled={isProcessingMembership}
              className="w-full text-center text-xs font-medium text-white/70 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Leave community
            </button>
          )}
        </>
      ) : existingRequest ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur">
          <CheckCircle2 size={18} />
          Request Sent
        </div>
      ) : (
        <button
          onClick={onMembershipClick}
          disabled={isProcessingMembership}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-purple-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPrivate ? (
            <>
              <Send size={18} />
              Request to Join
            </>
          ) : (
            <>
              <Plus size={18} />
              Join Community
            </>
          )}
        </button>
      )}
    </>
  );
}

export default CommunityMembership;