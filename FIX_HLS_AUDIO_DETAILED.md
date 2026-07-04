# Detailed Fix for HLS Audio Issue

## Current Problem

Your HLS conversion creates:
1. Video segments WITHOUT audio (`-an` flag removes audio)
2. Separate `.aac` audio files (raw audio, not HLS playlists)
3. Master playlist points to raw `.aac` files instead of HLS playlists

This causes "Audio: None" error because HLS players can't play raw `.aac` files.

## Solution Options

### Option 1: Quick Fix - Include Audio in Video Segments (Recommended)

In `/internal/services/hls_service.go`, modify the `ConvertToHLSWithDRMProgress` function:

**Find this section (around line 620):**
```go
cmd := exec.Command(
    ffmpegPath, "-i", video,
    "-vf", fmt.Sprintf("scale=w=%d:h=%d", res.Width, res.Height),
    "-c:v", "libx264",
    "-b:v", res.Bitrate,
    "-an", // Remove audio from HLS segments (audio handled separately)
    "-hls_time", "6",
    "-hls_key_info_file", uniqueKeyInfoPath,
    "-hls_playlist_type", "vod",
    "-f", "hls",
    outPath,
)
```

**Replace with:**
```go
cmd := exec.Command(
    ffmpegPath, "-i", video,
    "-vf", fmt.Sprintf("scale=w=%d:h=%d", res.Width, res.Height),
    "-c:v", "libx264",
    "-b:v", res.Bitrate,
    // Include audio in segments
    "-c:a", "aac",
    "-b:a", "128k",
    "-ac", "2",
    "-ar", "48000",
    "-hls_time", "6",
    "-hls_key_info_file", uniqueKeyInfoPath,
    "-hls_playlist_type", "vod",
    "-f", "hls",
    outPath,
)
```

**Also update the master playlist generation (around line 647):**
```go
// Remove the AUDIO="audio" parameter since audio is now in video segments
masterPlaylist += fmt.Sprintf(
    "#EXT-X-STREAM-INF:BANDWIDTH=%s,RESOLUTION=%dx%d,SUBTITLES=\"subs\"\n%s/index.m3u8\n",
    res.Bitrate, res.Width, res.Height, res.Name,
)
```

### Option 2: Proper Demuxed Audio (Advanced)

If you need separate audio tracks (for multiple languages), the audio must be in HLS format:

1. **Create HLS playlists for audio** (not raw `.aac` files):
```go
// For each audio track, create an HLS playlist
cmd := exec.Command(
    ffmpegPath,
    "-i", video,
    "-map", "0:a:0", // First audio track
    "-c:a", "aac",
    "-b:a", "128k",
    "-hls_time", "6",
    "-hls_key_info_file", uniqueKeyInfoPath,
    "-hls_playlist_type", "vod",
    "-f", "hls",
    "audio/eng/index.m3u8", // HLS playlist, not .aac
)
```

2. **Update master playlist to point to HLS playlists**:
```go
// Point to index.m3u8, not .aac
masterPlaylist += fmt.Sprintf(
    "#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"audio\",LANGUAGE=\"%s\",NAME=\"%s\",DEFAULT=%s,AUTOSELECT=%s,URI=\"audio/%s/index.m3u8\"\n",
    langCode, langName, isDefault, autoSelect, langCode,
)
```

## Testing After Fix

1. Re-encode a test video
2. Check the generated files:
   - **Option 1**: Video segments should contain audio
   - **Option 2**: `audio/eng/index.m3u8` should exist (not just `.aac`)

3. Test in browser - audio should work!

## File Structure

### Current (Broken):
```
output/
├── master.m3u8
├── audio/
│   ├── eng.aac  ❌ (raw audio file)
│   └── hin.aac  ❌ (raw audio file)
└── 720/
    ├── index.m3u8
    └── *.ts (video only, no audio)
```

### Option 1 Fix (Muxed):
```
output/
├── master.m3u8
└── 720/
    ├── index.m3u8
    └── *.ts (video + audio together) ✅
```

### Option 2 Fix (Demuxed):
```
output/
├── master.m3u8
├── audio/
│   ├── eng/
│   │   ├── index.m3u8 ✅ (HLS playlist)
│   │   └── *.ts (audio segments)
│   └── hin/
│       ├── index.m3u8 ✅ (HLS playlist)
│       └── *.ts (audio segments)
└── 720/
    ├── index.m3u8
    └── *.ts (video only)
```

## Quick Test Command

To verify audio is in your segments:
```bash
ffprobe -v error -show_streams output/720/segment0.ts | grep codec_type
```

Should show:
- codec_type=video
- codec_type=audio (if using Option 1)