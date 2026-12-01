import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import type { ApiPost } from "../../types/post";

type MediaItem = NonNullable<ApiPost["media"]>[number];

interface MediaViewerCanvasProps {
  currentMedia: MediaItem;
  currentIndex: number;
  mediaCount: number;
  postTitle: string;
  isFirst: boolean;
  isLast: boolean;
  isZoomed: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleZoom: () => void;
}

function MediaViewerCanvas({
  currentMedia,
  currentIndex,
  mediaCount,
  postTitle,
  isFirst,
  isLast,
  isZoomed,
  onClose,
  onPrevious,
  onNext,
  onToggleZoom,
}: MediaViewerCanvasProps) {
  return (
    <section className="relative flex min-h-[240px] h-[42vh] shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-border bg-surface shadow-sm lg:h-auto lg:min-h-0 lg:flex-1">
      {/* Close Viewer */}
      <button
        onClick={onClose}
        aria-label="Close media viewer"
        className="absolute left-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
      >
        <X size={22} />
      </button>

      {/* Previous Media */}
      {!isFirst && (
        <button
          onClick={onPrevious}
          aria-label="Previous media"
          className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white sm:left-5 sm:h-12 sm:w-12"
        >
          <ChevronLeft size={27} />
        </button>
      )}

      {/* Current Media */}
      <div className="flex h-full min-h-0 w-full items-center justify-center overflow-auto p-3 sm:p-5">
        {currentMedia.type === "image" ? (
          <img
            key={currentMedia.publicId || currentMedia.url}
            src={currentMedia.url}
            alt={`Image ${currentIndex + 1} from ${postTitle}`}
            onClick={onToggleZoom}
            className={`h-full w-full select-none object-contain transition-transform duration-300 ${
              isZoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in"
            }`}
            draggable={false}
          />
        ) : (
          <video
            key={currentMedia.publicId || currentMedia.url}
            src={currentMedia.url}
            poster={currentMedia.thumbnailUrl || undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="h-auto w-auto max-h-full max-w-full object-contain"
          >
            Your browser does not support video playback.
          </video>
        )}
      </div>

      {/* Next Media */}
      {!isLast && (
        <button
          onClick={onNext}
          aria-label="Next media"
          className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white sm:right-5 sm:h-12 sm:w-12"
        >
          <ChevronRight size={27} />
        </button>
      )}

      {/* Zoom Button */}
      {currentMedia.type === "image" && (
        <button
          onClick={onToggleZoom}
          aria-label={isZoomed ? "Zoom out" : "Zoom in"}
          className="absolute bottom-4 right-4 z-20 rounded-xl border border-border bg-surface/90 p-3 text-text shadow-md backdrop-blur-sm transition hover:bg-primary hover:text-white"
        >
          {isZoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
        </button>
      )}

      {/* Media Counter */}
      {mediaCount > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-border bg-surface/90 px-4 py-2 text-xs font-semibold text-text shadow-md backdrop-blur-sm">
          {currentIndex + 1} / {mediaCount}
        </div>
      )}
    </section>
  );
}

export default MediaViewerCanvas;