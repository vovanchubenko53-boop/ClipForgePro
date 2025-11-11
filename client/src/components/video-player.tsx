import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VideoClip } from "@shared/schema";

interface VideoPlayerProps {
  clip: VideoClip;
  onClose: () => void;
}

export function VideoPlayer({ clip, onClose }: VideoPlayerProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "auto";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6"
      onClick={onClose}
      data-testid="video-player-modal"
    >
      <div
        className="relative max-w-3xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          size="icon"
          variant="ghost"
          className="absolute -top-12 right-0 text-white hover:bg-white/20"
          onClick={onClose}
          data-testid="button-close-player"
        >
          <X className="w-6 h-6" />
        </Button>

        <div className="rounded-2xl overflow-hidden bg-black">
          <video
            src={clip.videoUrl}
            controls
            autoPlay
            className="w-full max-h-[80vh]"
            data-testid="video-element"
          />
        </div>

        <div className="mt-4 text-center text-white">
          <h3 className="font-semibold text-lg">{clip.filename}</h3>
          <p className="text-sm text-white/70">
            Scene Score: {(clip.sceneScore * 100).toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
}
