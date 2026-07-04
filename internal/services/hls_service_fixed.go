package services

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
)

// ConvertToHLSWithDRMProgressFixed converts to HLS with audio included in segments
// This is a fixed version that creates muxed audio/video segments for better compatibility
func ConvertToHLSWithDRMProgressFixed(video string, uniqueFolder string, progressCallback HLSProgressCallback) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	uniqueKeyInfoPath := filepath.Join(uniqueOutputDir, "enc.keyinfo")
	resolutions := []struct {
		Name       string
		Width      int
		Height     int
		Bitrate    string
		AudioBitrate string
	}{
		{"144", 256, 144, "150k", "64k"},
		{"240", 426, 240, "300k", "96k"},
		{"360", 640, 360, "600k", "96k"},
		{"480", 854, 480, "1000k", "128k"},
		{"720", 1280, 720, "1800k", "128k"},
		{"1080", 1920, 1080, "3000k", "192k"},
	}

	masterPlaylist := "#EXTM3U\n#EXT-X-VERSION:3\n"
	
	// Add subtitles to master playlist (keep subtitle support)
	subsDir := filepath.Join(uniqueOutputDir, "subs")
	if files, err := os.ReadDir(subsDir); err == nil {
		for _, file := range files {
			if filepath.Ext(file.Name()) == ".vtt" {
				langCode := file.Name()[:len(file.Name())-4]
				langName := getLanguageName(langCode)
				isDefault := "NO"
				
				if langCode == "eng" {
					isDefault = "YES"
				}
				
				masterPlaylist += fmt.Sprintf(
					"#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID=\"subs\",LANGUAGE=\"%s\",NAME=\"%s\",DEFAULT=%s,AUTOSELECT=YES,FORCED=NO,URI=\"subs/%s.vtt\"\n",
					langCode, langName, isDefault, langCode,
				)
			}
		}
	}
	
	masterPlaylist += "\n"

	for i, res := range resolutions {
		resDir := filepath.Join(uniqueOutputDir, res.Name)
		os.MkdirAll(resDir, 0755)

		outPath := filepath.Join(resDir, "index.m3u8")

		// Report progress at start of each resolution
		if progressCallback != nil {
			progress := (i * 100) / len(resolutions)
			progressCallback(res.Name, progress)
		}

		// Include audio in the segments (muxed approach)
		cmd := exec.Command(
			ffmpegPath, "-i", video,
			"-vf", fmt.Sprintf("scale=w=%d:h=%d:force_original_aspect_ratio=decrease,pad=%d:%d:(ow-iw)/2:(oh-ih)/2", res.Width, res.Height, res.Width, res.Height),
			"-c:v", "libx264",
			"-preset", "fast",
			"-crf", "23",
			"-b:v", res.Bitrate,
			"-maxrate", res.Bitrate,
			"-bufsize", res.Bitrate,
			// Audio settings - INCLUDE audio in segments
			"-c:a", "aac",
			"-b:a", res.AudioBitrate,
			"-ac", "2", // Stereo
			"-ar", "48000", // 48kHz sample rate
			// HLS settings
			"-hls_time", "6",
			"-hls_key_info_file", uniqueKeyInfoPath,
			"-hls_playlist_type", "vod",
			"-hls_segment_type", "mpegts",
			"-hls_flags", "independent_segments",
			"-g", "48", // GOP size (keyframe interval)
			"-keyint_min", "48",
			"-sc_threshold", "0",
			"-f", "hls",
			outPath,
		)

		cmd.Stderr = os.Stderr
		cmd.Stdout = os.Stdout
		if err := cmd.Run(); err != nil {
			return fmt.Errorf("failed to convert resolution %s: %v", res.Name, err)
		}

		// Report progress completion for this resolution
		if progressCallback != nil {
			progress := ((i + 1) * 100) / len(resolutions)
			progressCallback(res.Name, progress)
		}

		// Determine video and audio codecs
		videoCodec := "avc1.64001e" // H.264 Main Profile Level 3.0
		if res.Height >= 1080 {
			videoCodec = "avc1.640028" // H.264 Main Profile Level 4.0
		} else if res.Height >= 720 {
			videoCodec = "avc1.64001f" // H.264 Main Profile Level 3.1
		}
		
		audioCodec := "mp4a.40.2" // AAC-LC

		// Append to master.m3u8 with subtitle groups (no separate audio group needed)
		masterPlaylist += fmt.Sprintf(
			"#EXT-X-STREAM-INF:BANDWIDTH=%d,RESOLUTION=%dx%d,CODECS=\"%s,%s\",SUBTITLES=\"subs\"\n%s/index.m3u8\n",
			parseInt(res.Bitrate) + parseInt(res.AudioBitrate), res.Width, res.Height, videoCodec, audioCodec, res.Name,
		)
	}

	// Write master.m3u8
	return os.WriteFile(filepath.Join(uniqueOutputDir, "master.m3u8"), []byte(masterPlaylist), 0644)
}

// Helper function to parse bitrate strings
func parseInt(bitrate string) int {
	// Remove 'k' suffix and convert to integer
	value := 0
	fmt.Sscanf(bitrate, "%dk", &value)
	return value * 1000 // Convert to bits per second
}

// Alternative: Create both muxed and demuxed versions
func ConvertToHLSWithBothMuxedAndDemuxed(video string, uniqueFolder string, progressCallback HLSProgressCallback) error {
	// First, create the standard demuxed version
	if err := ConvertToHLSWithDRMProgress(video, uniqueFolder, progressCallback); err != nil {
		return fmt.Errorf("failed to create demuxed HLS: %v", err)
	}
	
	// Then create a muxed version in a subfolder
	muxedFolder := filepath.Join(uniqueFolder, "muxed")
	if err := ConvertToHLSWithDRMProgressFixed(video, muxedFolder, progressCallback); err != nil {
		return fmt.Errorf("failed to create muxed HLS: %v", err)
	}
	
	return nil
}