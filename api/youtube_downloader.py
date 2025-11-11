import yt_dlp
from pathlib import Path
import asyncio

async def download_youtube_video(url: str, output_dir: str, session_id: str) -> str:
    """Download video from YouTube using yt-dlp"""
    
    output_template = str(Path(output_dir) / f"{session_id}.%(ext)s")
    
    ydl_opts = {
        'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
        'outtmpl': output_template,
        'quiet': True,
        'no_warnings': True,
    }
    
    def download():
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            return filename
    
    loop = asyncio.get_event_loop()
    filename = await loop.run_in_executor(None, download)
    
    return filename
