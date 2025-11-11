import cv2
import numpy as np
import subprocess
from pathlib import Path
from typing import List, Dict
import json

class VideoProcessor:
    """Video processing using OpenCV and FFmpeg"""
    
    def __init__(self, video_path: str):
        self.video_path = video_path
        self.cap = cv2.VideoCapture(video_path)
        if not self.cap.isOpened():
            raise ValueError(f"Could not open video: {video_path}")
    
    def get_duration(self) -> float:
        """Get video duration in seconds"""
        fps = self.cap.get(cv2.CAP_PROP_FPS)
        frame_count = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
        return frame_count / fps if fps > 0 else 0
    
    def detect_scenes(self, clip_duration: int = 60, min_clips: int = 3, max_clips: int = 10) -> List[Dict]:
        """
        Detect interesting scenes using OpenCV
        
        Algorithm:
        1. Sample frames at regular intervals
        2. Calculate scene activity scores based on:
           - Histogram changes (color variance)
           - Motion detection (frame differences)
           - Edge density (sharpness/detail)
        3. Select top scoring segments
        """
        duration = self.get_duration()
        fps = self.cap.get(cv2.CAP_PROP_FPS)
        
        sample_interval = 1.0
        frame_scores = []
        prev_frame = None
        prev_hist = None
        
        self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        
        frame_idx = 0
        while True:
            ret, frame = self.cap.read()
            if not ret:
                break
            
            timestamp = frame_idx / fps
            
            if frame_idx % int(fps * sample_interval) == 0:
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                
                motion_score = 0
                hist_score = 0
                edge_score = 0
                
                if prev_frame is not None:
                    diff = cv2.absdiff(gray, prev_frame)
                    motion_score = np.mean(diff) / 255.0
                
                hist = cv2.calcHist([frame], [0, 1, 2], None, [8, 8, 8], [0, 256, 0, 256, 0, 256])
                hist = cv2.normalize(hist, hist).flatten()
                
                if prev_hist is not None:
                    hist_score = cv2.compareHist(hist, prev_hist, cv2.HISTCMP_BHATTACHARYYA)
                
                edges = cv2.Canny(gray, 50, 150)
                edge_score = np.count_nonzero(edges) / edges.size
                
                activity_score = (
                    motion_score * 0.4 +
                    hist_score * 0.3 +
                    edge_score * 0.3
                )
                
                frame_scores.append({
                    "timestamp": timestamp,
                    "score": activity_score
                })
                
                prev_frame = gray
                prev_hist = hist
            
            frame_idx += 1
        
        self.cap.release()
        
        segment_scores = []
        segment_duration = clip_duration
        
        for i in range(0, len(frame_scores), int(segment_duration / sample_interval)):
            segment = frame_scores[i:i+int(segment_duration / sample_interval)]
            if len(segment) < 3:
                continue
            
            avg_score = np.mean([f["score"] for f in segment])
            peak_score = np.max([f["score"] for f in segment])
            
            combined_score = avg_score * 0.6 + peak_score * 0.4
            
            start_time = segment[0]["timestamp"]
            
            if start_time + clip_duration <= duration:
                segment_scores.append({
                    "start_time": start_time,
                    "score": combined_score
                })
        
        segment_scores.sort(key=lambda x: x["score"], reverse=True)
        
        num_clips = min(max_clips, max(min_clips, len(segment_scores)))
        selected_scenes = segment_scores[:num_clips]
        
        selected_scenes.sort(key=lambda x: x["start_time"])
        
        return selected_scenes
    
    def cut_clip(self, start_time: float, duration: int, output_path: str, thumbnail_path: str):
        """
        Cut a clip from the video using FFmpeg with 9:16 vertical crop
        """
        try:
            cmd = [
                'ffmpeg',
                '-i', self.video_path,
                '-ss', str(start_time),
                '-t', str(duration),
                '-vf', 'crop=ih*9/16:ih',
                '-c:v', 'libx264',
                '-preset', 'fast',
                '-crf', '23',
                '-c:a', 'aac',
                '-b:a', '128k',
                '-y',
                output_path
            ]
            
            subprocess.run(cmd, check=True, capture_output=True)
            
            thumb_cmd = [
                'ffmpeg',
                '-i', output_path,
                '-ss', str(duration / 2),
                '-vframes', '1',
                '-vf', 'scale=360:-1',
                '-y',
                thumbnail_path
            ]
            
            subprocess.run(thumb_cmd, check=True, capture_output=True)
            
        except subprocess.CalledProcessError as e:
            raise Exception(f"FFmpeg error: {e.stderr.decode()}")
