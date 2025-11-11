import { z } from "zod";

export const videoSessionSchema = z.object({
  id: z.string(),
  originalFilename: z.string(),
  sourceType: z.enum(["upload", "youtube"]),
  youtubeUrl: z.string().optional(),
  duration: z.number(),
  status: z.enum(["uploading", "analyzing", "cutting", "completed", "failed"]),
  progress: z.number().min(0).max(100),
  clipDuration: z.number(),
  createdAt: z.string(),
});

export const videoClipSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  filename: z.string(),
  startTime: z.number(),
  duration: z.number(),
  thumbnailUrl: z.string(),
  videoUrl: z.string(),
  sceneScore: z.number(),
  createdAt: z.string(),
});

export const processRequestSchema = z.object({
  sessionId: z.string(),
  clipDuration: z.number().min(30).max(300),
});

export const youtubeRequestSchema = z.object({
  url: z.string().url(),
  clipDuration: z.number().min(30).max(300),
});

export type VideoSession = z.infer<typeof videoSessionSchema>;
export type VideoClip = z.infer<typeof videoClipSchema>;
export type ProcessRequest = z.infer<typeof processRequestSchema>;
export type YouTubeRequest = z.infer<typeof youtubeRequestSchema>;

export const insertVideoSessionSchema = videoSessionSchema.omit({ id: true, createdAt: true });
export const insertVideoClipSchema = videoClipSchema.omit({ id: true, createdAt: true });

export type InsertVideoSession = z.infer<typeof insertVideoSessionSchema>;
export type InsertVideoClip = z.infer<typeof insertVideoClipSchema>;
