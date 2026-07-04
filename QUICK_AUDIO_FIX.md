# Quick Audio Fix for HLS Video Playback

## The Problem
Your videos have "Audio: None" because the audio is being removed from video segments and saved as separate `.aac` files that HLS players can't use.

## Quick Fix (1 minute)

Edit `/internal/services/hls_service.go`:

### Find this (around line 621-632):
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

### Replace with:
```go
cmd := exec.Command(
    ffmpegPath, "-i", video,
    "-vf", fmt.Sprintf("scale=w=%d:h=%d", res.Width, res.Height),
    "-c:v", "libx264",
    "-b:v", res.Bitrate,
    "-c:a", "aac",       // Encode audio as AAC
    "-b:a", "128k",      // Audio bitrate
    "-ac", "2",          // Stereo audio
    "-ar", "48000",      // Sample rate
    "-hls_time", "6",
    "-hls_key_info_file", uniqueKeyInfoPath,
    "-hls_playlist_type", "vod",
    "-f", "hls",
    outPath,
)
```

### Also update (around line 647):
```go
// OLD:
masterPlaylist += fmt.Sprintf(
    "#EXT-X-STREAM-INF:BANDWIDTH=%s,RESOLUTION=%dx%d,AUDIO=\"audio\",SUBTITLES=\"subs\"\n%s/index.m3u8\n",
    res.Bitrate, res.Width, res.Height, res.Name,
)

// NEW (remove AUDIO="audio" since audio is now in video):
masterPlaylist += fmt.Sprintf(
    "#EXT-X-STREAM-INF:BANDWIDTH=%s,RESOLUTION=%dx%d,SUBTITLES=\"subs\"\n%s/index.m3u8\n",
    res.Bitrate, res.Width, res.Height, res.Name,
)
```

## That's it!

1. Make these changes
2. Rebuild: `wails build`
3. Re-encode a video
4. Audio will work!

## What changed?
- Removed `-an` flag (which was stripping audio)
- Added audio encoding parameters
- Audio is now included in video segments (muxed)
- Removed separate audio track reference from master playlist