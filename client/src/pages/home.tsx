import { useState } from "react";
import { Upload, Link as LinkIcon, Film } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { DurationSelector } from "@/components/duration-selector";
import { ProgressTracker } from "@/components/progress-tracker";
import { ClipGallery } from "@/components/clip-gallery";
import { useSessionPolling } from "@/hooks/use-session-polling";
import { api } from "@/lib/api";
import type { VideoSession } from "@shared/schema";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [clipDuration, setClipDuration] = useState(60);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const session = useSessionPolling(sessionId, !!sessionId);

  const uploadMutation = useMutation({
    mutationFn: api.uploadVideo,
    onSuccess: (data: VideoSession) => {
      setSessionId(data.id);
      toast({
        title: "Upload successful",
        description: "Starting video analysis...",
      });
      analyzeMutation.mutate({
        sessionId: data.id,
        clipDuration,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const youtubeMutation = useMutation({
    mutationFn: api.processYouTube,
    onSuccess: (data: VideoSession) => {
      setSessionId(data.id);
      toast({
        title: "YouTube video queued",
        description: "Downloading and processing...",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "YouTube fetch failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: api.analyzeVideo,
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    const validTypes = ["video/mp4", "video/quicktime", "video/x-matroska"];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload MP4, MOV, or MKV files only.",
        variant: "destructive",
      });
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a video file first.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate(selectedFile);
  };

  const handleYouTubeSubmit = async () => {
    if (!youtubeUrl) {
      toast({
        title: "No URL provided",
        description: "Please enter a YouTube URL.",
        variant: "destructive",
      });
      return;
    }

    youtubeMutation.mutate({
      url: youtubeUrl,
      clipDuration,
    });
  };

  const handleReset = () => {
    setSessionId(null);
    setSelectedFile(null);
    setYoutubeUrl("");
  };

  const showGallery = session?.status === "completed";
  const showProgress = session && session.status !== "completed" && session.status !== "failed";
  const isProcessing = uploadMutation.isPending || youtubeMutation.isPending || showProgress;

  return (
    <div className="min-h-screen bg-background">
      {showProgress && session && <ProgressTracker session={session} />}
      
      <div className="max-w-7xl mx-auto px-6 py-12">
        {!session && (
          <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <div className="max-w-2xl mx-auto w-full space-y-12">
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center mb-6">
                  <Film className="w-12 h-12 text-primary" />
                </div>
                <h1 className="text-5xl font-bold tracking-tight">
                  ClipForge Pro
                </h1>
                <p className="text-lg text-muted-foreground">
                  Transform long videos into engaging short clips with AI-powered scene detection
                </p>
              </div>

              <Card className="p-8 space-y-8">
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`
                    border-2 border-dashed rounded-xl p-12 text-center space-y-6 transition-all
                    ${isDragging ? "border-primary bg-primary/5" : "border-border"}
                    hover-elevate
                  `}
                  data-testid="upload-zone"
                >
                  <div className="flex justify-center">
                    <div className={`
                      p-6 rounded-full bg-primary/10 transition-transform
                      ${isDragging ? "scale-110" : ""}
                    `}>
                      <Upload className="w-16 h-16 text-primary" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold">
                      {selectedFile ? selectedFile.name : "Drop your video here"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      or click to browse
                    </p>
                  </div>

                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/x-matroska"
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    className="hidden"
                    id="file-input"
                    data-testid="input-file"
                  />
                  <label htmlFor="file-input">
                    <Button asChild variant="outline" size="lg" className="cursor-pointer" data-testid="button-browse">
                      <span>Browse Files</span>
                    </Button>
                  </label>

                  <div className="flex gap-2 justify-center flex-wrap">
                    <Badge variant="secondary" data-testid="badge-mp4">MP4</Badge>
                    <Badge variant="secondary" data-testid="badge-mov">MOV</Badge>
                    <Badge variant="secondary" data-testid="badge-mkv">MKV</Badge>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-4 text-muted-foreground">OR</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-medium">YouTube URL</label>
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        type="url"
                        placeholder="https://youtube.com/watch?v=..."
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        className="pl-12 border-2"
                        data-testid="input-youtube"
                      />
                    </div>
                    <Button 
                      onClick={handleYouTubeSubmit}
                      variant="outline"
                      disabled={isProcessing}
                      data-testid="button-fetch-youtube"
                    >
                      Fetch
                    </Button>
                  </div>
                </div>

                <DurationSelector value={clipDuration} onChange={setClipDuration} />

                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || isProcessing}
                  size="lg"
                  className="w-full py-6 text-lg rounded-xl"
                  data-testid="button-start-processing"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Start Processing"}
                </Button>
              </Card>
            </div>
          </div>
        )}

        {showGallery && sessionId && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-semibold">Processing Complete!</h2>
              <Button
                onClick={handleReset}
                variant="outline"
                data-testid="button-new-video"
              >
                Process New Video
              </Button>
            </div>
            <ClipGallery sessionId={sessionId} />
          </div>
        )}

        {session?.status === "failed" && (
          <div className="flex flex-col items-center justify-center py-24 space-y-6">
            <div className="w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center">
              <Film className="w-12 h-12 text-destructive" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">Processing Failed</h3>
              <p className="text-muted-foreground">
                An error occurred while processing your video
              </p>
            </div>
            <Button onClick={handleReset} data-testid="button-try-again">
              Try Again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
