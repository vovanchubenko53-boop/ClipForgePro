import { type VideoSession, type VideoClip, type InsertVideoSession, type InsertVideoClip } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createSession(session: InsertVideoSession): Promise<VideoSession>;
  getSession(id: string): Promise<VideoSession | undefined>;
  updateSession(id: string, updates: Partial<VideoSession>): Promise<VideoSession | undefined>;
  
  createClip(clip: InsertVideoClip): Promise<VideoClip>;
  getClipsBySession(sessionId: string): Promise<VideoClip[]>;
  getClip(id: string): Promise<VideoClip | undefined>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, VideoSession>;
  private clips: Map<string, VideoClip>;

  constructor() {
    this.sessions = new Map();
    this.clips = new Map();
  }

  async createSession(insertSession: InsertVideoSession): Promise<VideoSession> {
    const id = randomUUID();
    const session: VideoSession = { 
      ...insertSession, 
      id,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<VideoSession | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<VideoSession>): Promise<VideoSession | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  async createClip(insertClip: InsertVideoClip): Promise<VideoClip> {
    const id = randomUUID();
    const clip: VideoClip = {
      ...insertClip,
      id,
      createdAt: new Date().toISOString(),
    };
    this.clips.set(id, clip);
    return clip;
  }

  async getClipsBySession(sessionId: string): Promise<VideoClip[]> {
    return Array.from(this.clips.values()).filter(
      (clip) => clip.sessionId === sessionId
    );
  }

  async getClip(id: string): Promise<VideoClip | undefined> {
    return this.clips.get(id);
  }
}

export const storage = new MemStorage();
