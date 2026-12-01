interface PostLinkPreviewProps {
  linkPreview?: {
    url: string;
    image?: string;
    siteName?: string;
    title?: string;
    description?: string;
  } | null;
}

function PostLinkPreview({ linkPreview }: PostLinkPreviewProps) {
  if (!linkPreview?.url) return null;

  return (
    <a
      href={linkPreview.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-6 block overflow-hidden rounded-2xl border border-border transition hover:border-primary/40"
    >
      {linkPreview.image && (
        <img
          src={linkPreview.image}
          alt=""
          className="max-h-64 w-full object-cover"
        />
      )}

      <div className="p-4">
        {linkPreview.siteName && (
          <p className="text-xs font-semibold text-primary">
            {linkPreview.siteName}
          </p>
        )}

        <h3 className="mt-1 font-bold text-text">
          {linkPreview.title || linkPreview.url}
        </h3>

        {linkPreview.description && (
          <p className="mt-2 text-sm text-muted">
            {linkPreview.description}
          </p>
        )}
      </div>
    </a>
  );
}

export default PostLinkPreview;
