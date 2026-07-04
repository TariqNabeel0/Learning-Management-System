# Fix for HLS Audio Issue

## Problem
The current HLS conversion removes audio from video segments using the `-an` flag, creating demuxed streams that require the player to handle separate audio tracks. This causes "Audio: None" errors in many players.

## Solution
Remove the `-an` flag and include audio encoding parameters to create muxed audio/video segments.

## Quick Fix

In `/internal/services/hls_service.go`, find the `ConvertToHLSWithDRMProgress` function around line 620 and make these changes:

### Change this:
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

### To this:
```go
cmd := exec.Command(
    ffmpegPath, "-i", video,
    "-vf", fmt.Sprintf("scale=w=%d:h=%d", res.Width, res.Height),
    "-c:v", "libx264",
    "-b:v", res.Bitrate,
    // Audio settings - INCLUDE audio in segments
    "-c:a", "aac",
    "-b:a", "128k",
    "-ac", "2", // Stereo
    "-ar", "48000", // 48kHz sample rate
    "-hls_time", "6",
    "-hls_key_info_file", uniqueKeyInfoPath,
    "-hls_playlist_type", "vod",
    "-f", "hls",
    outPath,
)
```

## Complete Solution

For a more robust solution, you can:

1. **Variable audio bitrates per resolution:**
   ```go
   resolutions := []struct {
       Name         string
       Width        int
       Height       int
       Bitrate      string
       AudioBitrate string  // Add this
   }{
       {"144", 256, 144, "150k", "64k"},
       {"240", 426, 240, "300k", "96k"},
       {"360", 640, 360, "600k", "96k"},
       {"480", 854, 480, "1000k", "128k"},
       {"720", 1280, 720, "1800k", "128k"},
       {"1080", 1920, 1080, "3000k", "192k"},
   }
   ```

2. **Update the master playlist** to include codec information:
   ```go
   masterPlaylist += fmt.Sprintf(
       "#EXT-X-STREAM-INF:BANDWIDTH=%d,RESOLUTION=%dx%d,CODECS=\"avc1.64001f,mp4a.40.2\"\n%s/index.m3u8\n",
       parseInt(res.Bitrate) + parseInt(res.AudioBitrate), res.Width, res.Height, res.Name,
   )
   ```

## Alternative Approach

If you need to support both muxed and demuxed streams:

1. Keep the current demuxed version
2. Create an additional muxed version in a subfolder
3. Let the player choose based on compatibility

## Testing

After making these changes:

1. Re-encode a test video
2. Check that the `.ts` segments contain both audio and video:
   ```bash
   ffprobe -v error -show_streams output/720/segment0.ts | grep codec_type
   ```
   Should show both:
   - codec_type=video
   - codec_type=audio

3. Test playback in your players - the "Audio: None" issue should be resolved

## Notes

- This change will increase segment file sizes slightly due to included audio
- All modern players support muxed HLS streams
- The demuxed approach is mainly useful for adaptive audio (multiple languages/qualities)