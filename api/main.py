from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import uuid
import shutil
import asyncio
from pathlib import Path
from typing import List
import aiofiles

from .video_processor import VideoProcessor
from .youtube_downloader import download_youtube_video

app = FastAPI(title="ClipForge Pro API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("/tmp/clipforge/uploads")
CLIPS_DIR = Path("/tmp/clipforge/clips")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
CLIPS_DIR.mkdir(parents=True, exist_ok=True)

sessions = {}
clips_db = {}

class ProcessRequest(BaseModel):
    sessionId: str
    clipDuration: int

class YouTubeRequest(BaseModel):
    url: str
    clipDuration: int

@app.post("/api/upload")
async def upload_video(file: UploadFile = File(...)):
    """Upload a video file and create a processing session"""
    try:
        session_id = str(uuid.uuid4())
        filename = file.filename or "video.mp4"
        file_extension = Path(filename).suffix
        file_path = UPLOAD_DIR / f"{session_id}{file_extension}"
        
        async with aiofiles.open(file_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
        
        processor = VideoProcessor(str(file_path))
        duration = processor.get_duration()
        
        session = {
            "id": session_id,
            "originalFilename": filename,
            "sourceType": "upload",
            "duration": duration,
            "status": "uploading",
            "progress": 100,
            "clipDuration": 60,
            "filePath": str(file_path),
            "createdAt": "",
        }
        
        sessions[session_id] = session
        
        return session
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/process-youtube")
async def process_youtube(request: YouTubeRequest, background_tasks: BackgroundTasks):
    """Download and process a YouTube video"""
    try:
        session_id = str(uuid.uuid4())
        
        session = {
            "id": session_id,
            "originalFilename": "YouTube Video",
            "sourceType": "youtube",
            "youtubeUrl": request.url,
            "duration": 0,
            "status": "uploading",
            "progress": 0,
            "clipDuration": request.clipDuration,
            "filePath": "",
            "createdAt": "",
        }
        
        sessions[session_id] = session
        
        background_tasks.add_task(download_and_process_youtube, session_id, request.url)
        
        return session
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def download_and_process_youtube(session_id: str, url: str):
    """Background task to download YouTube video"""
    try:
        file_path = await download_youtube_video(url, str(UPLOAD_DIR), session_id)
        
        processor = VideoProcessor(file_path)
        duration = processor.get_duration()
        
        sessions[session_id].update({
            "filePath": file_path,
            "duration": duration,
            "status": "uploading",
            "progress": 100,
        })
    except Exception as e:
        sessions[session_id].update({
            "status": "failed",
            "error": str(e),
        })

@app.post("/api/analyze")
async def analyze_video(request: ProcessRequest, background_tasks: BackgroundTasks):
    """Start AI analysis and clip generation"""
    session = sessions.get(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session["status"] = "analyzing"
    session["progress"] = 0
    session["clipDuration"] = request.clipDuration
    
    background_tasks.add_task(process_video, request.sessionId, request.clipDuration)
    
    return session

async def process_video(session_id: str, clip_duration: int):
    """Background task to process video and generate clips"""
    session = sessions.get(session_id)
    if not session:
        return
    
    try:
        video_path = session["filePath"]
        
        processor = VideoProcessor(video_path)
        
        session["status"] = "analyzing"
        session["progress"] = 10
        
        scenes = processor.detect_scenes(clip_duration)
        
        session["progress"] = 50
        session["status"] = "cutting"
        
        output_dir = CLIPS_DIR / session_id
        output_dir.mkdir(parents=True, exist_ok=True)
        
        clips = []
        for i, scene in enumerate(scenes):
            clip_path = output_dir / f"clip_{i+1}.mp4"
            thumbnail_path = output_dir / f"clip_{i+1}_thumb.jpg"
            
            processor.cut_clip(
                scene["start_time"],
                clip_duration,
                str(clip_path),
                str(thumbnail_path)
            )
            
            clip = {
                "id": str(uuid.uuid4()),
                "sessionId": session_id,
                "filename": f"clip_{i+1}.mp4",
                "startTime": scene["start_time"],
                "duration": clip_duration,
                "thumbnailUrl": f"/api/thumbnail/{session_id}/clip_{i+1}_thumb.jpg",
                "videoUrl": f"/api/video/{session_id}/clip_{i+1}.mp4",
                "sceneScore": scene["score"],
                "createdAt": "",
            }
            
            clips.append(clip)
            clips_db[clip["id"]] = clip
            
            progress = 50 + int((i + 1) / len(scenes) * 50)
            session["progress"] = progress
        
        session["status"] = "completed"
        session["progress"] = 100
        session["clips"] = clips
        
    except Exception as e:
        session["status"] = "failed"
        session["error"] = str(e)

@app.get("/api/clips/{session_id}")
async def get_clips(session_id: str):
    """Get all clips for a session"""
    session = sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return session.get("clips", [])

@app.get("/api/session/{session_id}")
async def get_session(session_id: str):
    """Get session status"""
    session = sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return session

@app.get("/api/video/{session_id}/{filename}")
async def get_video(session_id: str, filename: str):
    """Stream a video clip"""
    file_path = CLIPS_DIR / session_id / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Video not found")
    
    return FileResponse(file_path, media_type="video/mp4")

@app.get("/api/thumbnail/{session_id}/{filename}")
async def get_thumbnail(session_id: str, filename: str):
    """Get a clip thumbnail"""
    file_path = CLIPS_DIR / session_id / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    
    return FileResponse(file_path, media_type="image/jpeg")

@app.get("/api/download/{clip_id}")
async def download_clip(clip_id: str):
    """Download a single clip"""
    clip = clips_db.get(clip_id)
    if not clip:
        raise HTTPException(status_code=404, detail="Clip not found")
    
    file_path = CLIPS_DIR / clip["sessionId"] / clip["filename"]
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        file_path,
        media_type="video/mp4",
        filename=clip["filename"]
    )

@app.get("/api/download-all/{session_id}")
async def download_all(session_id: str):
    """Download all clips as a ZIP archive"""
    import zipfile
    from io import BytesIO
    
    session = sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    clips = session.get("clips", [])
    if not clips:
        raise HTTPException(status_code=404, detail="No clips found")
    
    zip_buffer = BytesIO()
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        for clip in clips:
            file_path = CLIPS_DIR / session_id / clip["filename"]
            if file_path.exists():
                zip_file.write(file_path, clip["filename"])
    
    zip_buffer.seek(0)
    
    return StreamingResponse(
        iter([zip_buffer.getvalue()]),
        media_type="application/zip",
        headers={
            "Content-Disposition": f"attachment; filename=clipforge_clips_{session_id}.zip"
        }
    )

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}
