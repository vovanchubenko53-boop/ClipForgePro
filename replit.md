# ClipForge Pro

An AI-powered video clipping platform that automatically transforms long videos into engaging short clips using intelligent scene detection.

## Project Overview

ClipForge Pro analyzes videos using OpenAI CLIP embeddings and OpenCV to detect the most interesting scenes, then automatically cuts them into vertical (9:16) short-form clips perfect for social media.

## Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS + Shadcn UI components
- **State Management**: TanStack Query for data fetching
- **Routing**: Wouter for lightweight routing
- **Design System**: Dark theme with #00BFA6 accent color

### Backend (To be implemented in Task 2)
- **Framework**: FastAPI (Python)
- **Video Processing**: FFmpeg for cutting and cropping
- **AI/ML**: 
  - PyTorch + Transformers (CLIP model for scene detection)
  - OpenCV (frame extraction and analysis)
- **YouTube Download**: yt-dlp
- **Storage**: Local filesystem (/tmp/clips)

## Features

### Current Implementation (Task 1 - Frontend)
✅ Upload zone with drag-and-drop support for MP4/MOV/MKV files
✅ YouTube URL input with fetch functionality
✅ Clip duration selector (60/90/120/180 seconds + custom)
✅ Multi-stage progress tracker (Upload → Analyze → Cut → Ready)
✅ Clip gallery with 9:16 aspect ratio cards
✅ Video player modal with keyboard shortcuts
✅ Batch download functionality
✅ Responsive design (mobile, tablet, desktop)
✅ Beautiful loading and empty states

### Planned Features (Tasks 2-3)
🔲 FastAPI backend with video upload endpoints
🔲 AI scene analysis using CLIP embeddings
🔲 FFmpeg integration for video cutting
🔲 Automatic 9:16 vertical crop
🔲 Real-time progress updates
🔲 ZIP archive generation for batch downloads
🔲 YouTube video download integration

## Architecture

### Data Models

**VideoSession**:
- Tracks the processing state of an uploaded video
- Stores original filename, source type (upload/youtube), duration
- Progress tracking through stages: uploading → analyzing → cutting → completed

**VideoClip**:
- Represents an individual generated clip
- Stores start time, duration, thumbnail URL, video URL
- Scene score for quality ranking

### User Flow

1. **Upload**: User uploads video file or provides YouTube URL
2. **Configure**: Select desired clip duration (60-180 seconds or custom)
3. **Process**: System analyzes video and generates clips
4. **Review**: View clips in gallery with thumbnails and previews
5. **Export**: Download individual clips or all as ZIP

## Design Guidelines

The application follows professional video editing platform aesthetics (Descript, OpusClip) with:
- **Typography**: Inter for UI, JetBrains Mono for technical data
- **Spacing**: Consistent 4-6-8-12-16-24 scale
- **Layout**: Centered upload zone (max-w-2xl), full-width gallery (max-w-7xl)
- **Interactions**: Subtle hover elevations, smooth transitions
- **Accessibility**: 44px minimum touch targets, keyboard navigation, screen reader support

## Development Notes

### Frontend Standards
- All components use Shadcn UI primitives
- Dark mode is default with automatic theme system
- Components are modular and reusable
- Data fetching uses TanStack Query patterns
- All interactive elements have data-testid attributes

### Backend Requirements (Next Phase)
- Python 3.11+ with FastAPI
- FFmpeg must be installed system-wide
- GPU support optional but recommended for faster CLIP processing
- Async endpoints for all long-running operations

## Running the Project

The application requires both frontend and backend servers:

### Development Mode
```bash
# Option 1: Use the startup script (runs both servers)
./start-all.sh

# Option 2: Run servers separately
# Terminal 1 - FastAPI backend (port 8000)
python3 run_api.py

# Terminal 2 - Node.js frontend (port 5000)
npm run dev
```

The frontend server proxies API requests to the FastAPI backend at http://localhost:8000

## User Preferences

- Dark theme with teal accent (#00BFA6)
- Professional, minimal design
- No watermarks or limitations
- Focus on workflow efficiency
- Vertical-first clip previews (9:16 aspect ratio)

## Recent Changes

**2025-11-11**: Task 2 Complete - Backend Implementation
- Implemented FastAPI backend with all API endpoints
- Created OpenCV-based scene detection algorithm
- Integrated FFmpeg for video cutting with 9:16 vertical crop
- Added YouTube video download support via yt-dlp
- Implemented background task processing for video analysis
- Created thumbnail generation for clips
- Added ZIP archive generation for batch downloads

**2025-11-11**: Task 1 Complete - Schema & Frontend
- Created all data models and TypeScript interfaces
- Built complete React UI with all components
- Implemented upload zone, duration selector, progress tracker
- Created clip gallery with video player modal
- Configured dark theme design system
