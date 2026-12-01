import { Clock3, Sparkles } from "lucide-react";

interface PostAuthorHeaderProps {
  author: {
    name: string;
    avatar?: string;
  };
  createdAt: string;
}

function PostAuthorHeader({
  author,
  createdAt,
}: PostAuthorHeaderProps) {
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/30 to-primary/5 text-xl font-bold ring-2 ring-primary/10">
          {author.avatar ? (
            <img
              src={author.avatar}
              alt={author.name}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(author.name)
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-bold text-text">
              {author.name}
            </h3>

            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary">
              MEMBER
            </span>
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <Clock3 size={12} />
            <span>{formatDate(createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="hidden items-center gap-1.5 rounded-full bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary sm:flex">
        <Sparkles size={13} />
        Community Post
      </div>
    </div>
  );
}

export default PostAuthorHeader;