import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Play, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VideoPlayer } from "@/components/video-player";
import { VideoClip } from "@shared/schema";

interface ClipGalleryProps {
  sessionId: string;
}

export function ClipGallery({ sessionId }: ClipGalleryProps) {
  const [selectedClip, setSelectedClip] = useState<VideoClip | null>(null);

  const { data: clips, isLoading } = useQuery<VideoClip[]>({
    queryKey: ["/api/clips", sessionId],
  });

  const handleDownload = (clip: VideoClip) => {
    window.open(`/api/download/${clip.id}`, "_blank");
  };

  const handleDownloadAll = () => {
    window.open(`/api/download-all/${sessionId}`, "_blank");
  };

  const totalDuration = clips?.reduce((acc, clip) => acc + clip.duration, 0) || 0;
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-[9/16] bg-muted animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="flex gap-2">
                  <div className="h-9 flex-1 bg-muted rounded animate-pulse" />
                  <div className="h-9 flex-1 bg-muted rounded animate-pulse" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!clips || clips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-6">
        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
          <Play className="w-12 h-12 text-muted-foreground" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold">No clips generated</h3>
          <p className="text-muted-foreground">
            Upload your first video to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-semibold">Your Clips</h2>
          <p className="text-muted-foreground">
            {clips.length} {clips.length === 1 ? "clip" : "clips"} • {formatDuration(totalDuration)} total
          </p>
        </div>
      </div>

      <Card className="p-6 flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-semibold">Download All Clips</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Get all {clips.length} clips as a ZIP archive
          </p>
        </div>
        <Button
          onClick={handleDownloadAll}
          size="lg"
          className="rounded-xl"
          data-testid="button-download-all"
        >
          <Download className="w-5 h-5 mr-2" />
          Download ZIP
        </Button>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clips.map((clip, index) => (
          <Card
            key={clip.id}
            className="overflow-hidden group hover:-translate-y-1 transition-all duration-200"
            data-testid={`card-clip-${clip.id}`}
          >
            <div className="relative aspect-[9/16] bg-muted overflow-hidden">
              <img
                src={clip.thumbnailUrl}
                alt={`Clip ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Button
                    size="icon"
                    className="w-16 h-16 rounded-full"
                    onClick={() => setSelectedClip(clip)}
                    data-testid={`button-play-${clip.id}`}
                  >
                    <Play className="w-8 h-8" />
                  </Button>
                </div>
              </div>

              <Badge
                className="absolute top-2 right-2 font-mono"
                data-testid={`badge-duration-${clip.id}`}
              >
                {formatDuration(clip.duration)}
              </Badge>
            </div>

            <div className="p-4 space-y-3">
              <div className="space-y-1">
                <h3 className="font-semibold" data-testid={`text-clip-title-${clip.id}`}>
                  Clip {index + 1}
                </h3>
                <p className="text-xs text-muted-foreground font-mono">
                  Starts at {formatDuration(clip.startTime)}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setSelectedClip(clip)}
                  data-testid={`button-view-${clip.id}`}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Play
                </Button>
                <Button
                  variant="default"
                  className="flex-1"
                  onClick={() => handleDownload(clip)}
                  data-testid={`button-download-${clip.id}`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {selectedClip && (
        <VideoPlayer
          clip={selectedClip}
          onClose={() => setSelectedClip(null)}
        />
      )}
    </div>
  );
}
