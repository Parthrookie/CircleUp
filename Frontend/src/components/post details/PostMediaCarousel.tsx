import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";

import type { ApiPost } from "../../types/post";

interface PostMediaCarouselProps {
  postId: string;
  media: NonNullable<ApiPost["media"]>;
}

function PostMediaCarousel({
  postId,
  media,
}: PostMediaCarouselProps) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  const navigate = useNavigate();

  if (media.length === 0) return null;

  const currentMedia = media[activeMediaIndex];

  if (!currentMedia) return null;

  // Navigate to the full-screen media viewer
  const openMediaViewer = () => {
    navigate(`/post/${postId}/media/${activeMediaIndex}`);
  };

  // Previous media
  const goToPreviousMedia = () => {
    setActiveMediaIndex((current) =>
      current === 0 ? media.length - 1 : current - 1,
    );
  };

  // Next media
  const goToNextMedia = () => {
    setActiveMediaIndex((current) =>
      current === media.length - 1 ? 0 : current + 1,
    );
  };

  return (
    <div className="relative mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
      {/* Media */}
      <div className="flex min-h-[260px] max-h-[600px] items-center justify-center bg-primary/[0.03]">
        {currentMedia.type === "image" ? (
          <button
            type="button"
            onClick={openMediaViewer}
            aria-label={`Open image ${activeMediaIndex + 1} in full screen`}
            className="flex w-full cursor-zoom-in items-center justify-center"
          >
            <img
              src={currentMedia.url}
              alt={`Post attachment ${activeMediaIndex + 1}`}
              className="max-h-[600px] w-full object-contain"
            />
          </button>
        ) : (
          <div className="relative w-full">
            <video
              src={currentMedia.url}
              poster={currentMedia.thumbnailUrl}
              controls
              preload="metadata"
              playsInline
              className="max-h-[600px] w-full bg-surface"
            >
              Your browser does not support video playback.
            </video>

            <button
              type="button"
              onClick={openMediaViewer}
              aria-label="Open video in full screen viewer"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70"
            >
              <Maximize2 size={19} />
            </button>
          </div>
        )}
      </div>

      {/* Media Counter and Navigation */}
      {media.length > 1 && (
        <>
          {/* Media Counter */}
          <div className="absolute left-3 top-3 rounded-full border border-border bg-surface/90 px-3 py-1.5 text-xs font-semibold text-text shadow-sm backdrop-blur-sm">
            {activeMediaIndex + 1} / {media.length}
          </div>

          {/* Previous Button */}
          <button
            type="button"
            onClick={goToPreviousMedia}
            aria-label="Previous media"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
          >
            <ChevronLeft size={23} />
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={goToNextMedia}
            aria-label="Next media"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
          >
            <ChevronRight size={23} />
          </button>

          {/* Carousel Indicators */}
          <div className="flex items-center justify-center gap-2 border-t border-border bg-surface px-4 py-3">
            {media.map((item, index) => (
              <button
                key={item.publicId || index}
                type="button"
                onClick={() => setActiveMediaIndex(index)}
                aria-label={`Show media ${index + 1}`}
                aria-current={activeMediaIndex === index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeMediaIndex === index
                    ? "w-6 bg-primary"
                    : "w-2 bg-muted/30 hover:bg-primary/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default PostMediaCarousel;