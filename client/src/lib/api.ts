import { apiRequest } from "@/lib/queryClient";
import type { VideoSession, VideoClip, ProcessRequest, YouTubeRequest } from "@shared/schema";

export const api = {
  uploadVideo: async (file: File): Promise<VideoSession> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    return response.json();
  },

  processYouTube: async (request: YouTubeRequest): Promise<VideoSession> => {
    return apiRequest("POST", "/api/process-youtube", request);
  },

  analyzeVideo: async (request: ProcessRequest): Promise<VideoSession> => {
    return apiRequest("POST", "/api/analyze", request);
  },

  getSession: async (sessionId: string): Promise<VideoSession> => {
    const response = await fetch(`/api/session/${sessionId}`);
    if (!response.ok) {
      throw new Error("Failed to get session");
    }
    return await response.json();
  },

  getClips: async (sessionId: string): Promise<VideoClip[]> => {
    const response = await fetch(`/api/clips/${sessionId}`);
    if (!response.ok) {
      throw new Error("Failed to get clips");
    }
    return await response.json();
  },
};
