package services

import (
	"bytes"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

// ExtractAudioTracksAsHLS extracts audio tracks and creates HLS playlists for them
func ExtractAudioTracksAsHLS(video string, uniqueFolder string, keyInfoPath string) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	audioOutDir := filepath.Join(uniqueOutputDir, "audio")
	os.MkdirAll(audioOutDir, 0755)

	// Check how many audio streams exist in the video
	countCmd := exec.Command(
		ffprobePath, "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", video,
	)
	var countOut bytes.Buffer
	countCmd.Stdout = &countOut
	err := countCmd.Run()
	if err != nil {
		return fmt.Errorf("failed to count audio streams: %v", err)
	}

	audioStreams := strings.Split(strings.TrimSpace(countOut.String()), "\n")
	if len(audioStreams) == 0 || (len(audioStreams) == 1 && audioStreams[0] == "") {
		fmt.Println("No audio streams found in video")
		return nil
	}

	// Create HLS audio playlists for each audio stream
	audioLanguages := []string{"eng", "hin"} // Default languages
	
	for i := range audioStreams {
		if i >= len(audioLanguages) {
			break // Only process configured languages
		}
		
		lang := audioLanguages[i]
		langDir := filepath.Join(audioOutDir, lang)
		os.MkdirAll(langDir, 0755)
		
		outputPath := filepath.Join(langDir, "index.m3u8")
		
		// Create HLS audio playlist with encryption
		cmd := exec.Command(
			ffmpegPath,
			"-i", video,
			"-map", fmt.Sprintf("0:a:%d", i), // Select specific audio stream
			"-c:a", "aac",
			"-b:a", "128k",
			"-ac", "2",
			"-ar", "48000",
			"-hls_time", "6",
			"-hls_key_info_file", keyInfoPath,
			"-hls_playlist_type", "vod",
			"-hls_segment_type", "mpegts",
			"-hls_flags", "independent_segments",
			"-f", "hls",
			outputPath,
		)
		
		cmd.Stderr = os.Stderr
		cmd.Stdout = os.Stdout
		
		if err := cmd.Run(); err != nil {
			fmt.Printf("Failed to create HLS audio playlist for %s: %v\n", lang, err)
			continue
		}
		
		fmt.Printf("✅ Created HLS audio playlist: %s\n", outputPath)
	}
	
	return nil
}

// ConvertToHLSWithAudioFixed converts video to HLS with proper audio handling
func ConvertToHLSWithAudioFixed(video string, uniqueFolder string, progressCallback HLSProgressCallback) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	uniqueKeyInfoPath := filepath.Join(uniqueOutputDir, "enc.keyinfo")
	
	// First extract audio as HLS playlists
	if err := ExtractAudioTracksAsHLS(video, uniqueFolder, uniqueKeyInfoPath); err != nil {
		fmt.Printf("Warning: Failed to extract audio tracks: %v\n", err)
	}
	
	resolutions := []struct {
		Name    string
		Width   int
		Height  int
		Bitrate string
	}{
		{"144", 256, 144, "150k"},
		{"240", 426, 240, "300k"},
		{"360", 640, 360, "600k"},
		{"480", 854, 480, "1000k"},
		{"720", 1280, 720, "1800k"},
		{"1080", 1920, 1080, "3000k"},
	}

	masterPlaylist := "#EXTM3U\n#EXT-X-VERSION:3\n"
	
	// Add audio tracks to master playlist (pointing to HLS playlists, not raw AAC)
	audioDir := filepath.Join(uniqueOutputDir, "audio")
	if dirs, err := os.ReadDir(audioDir); err == nil {
		for _, dir := range dirs {
			if dir.IsDir() {
				langCode := dir.Name()
				langName := getLanguageName(langCode)
				isDefault := "NO"
				autoSelect := "NO"
				
				if langCode == "eng" {
					isDefault = "YES"
					autoSelect = "YES"
				}
				
				// Point to the HLS playlist, not raw AAC file
				masterPlaylist += fmt.Sprintf(
					"#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"audio\",LANGUAGE=\"%s\",NAME=\"%s\",DEFAULT=%s,AUTOSELECT=%s,URI=\"audio/%s/index.m3u8\"\n",
					langCode, langName, isDefault, autoSelect, langCode,
				)
			}
		}
	}
	
	// Add subtitles to master playlist
	subsDir := filepath.Join(uniqueOutputDir, "subs")
	if files, err := os.ReadDir(subsDir); err == nil {
		for _, file := range files {
			if strings.HasSuffix(file.Name(), ".vtt") {
				langCode := strings.TrimSuffix(file.Name(), ".vtt")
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

	// Create video variants (without audio)
	for i, res := range resolutions {
		resDir := filepath.Join(uniqueOutputDir, res.Name)
		os.MkdirAll(resDir, 0755)

		outPath := filepath.Join(resDir, "index.m3u8")

		if progressCallback != nil {
			progress := (i * 100) / len(resolutions)
			progressCallback(res.Name, progress)
		}

		cmd := exec.Command(
			ffmpegPath, "-i", video,
			"-vf", fmt.Sprintf("scale=w=%d:h=%d", res.Width, res.Height),
			"-c:v", "libx264",
			"-b:v", res.Bitrate,
			"-an", // Remove audio from video segments (audio in separate playlists)
			"-hls_time", "6",
			"-hls_key_info_file", uniqueKeyInfoPath,
			"-hls_playlist_type", "vod",
			"-hls_segment_type", "mpegts",
			"-hls_flags", "independent_segments",
			"-f", "hls",
			outPath,
		)

		cmd.Stderr = os.Stderr
		cmd.Stdout = os.Stdout
		if err := cmd.Run(); err != nil {
			return fmt.Errorf("failed to convert resolution %s: %v", res.Name, err)
		}

		if progressCallback != nil {
			progress := ((i + 1) * 100) / len(resolutions)
			progressCallback(res.Name, progress)
		}

		// Append to master.m3u8 with audio and subtitle groups
		masterPlaylist += fmt.Sprintf(
			"#EXT-X-STREAM-INF:BANDWIDTH=%s,RESOLUTION=%dx%d,AUDIO=\"audio\",SUBTITLES=\"subs\"\n%s/index.m3u8\n",
			res.Bitrate, res.Width, res.Height, res.Name,
		)
	}

	// Write master.m3u8
	return os.WriteFile(filepath.Join(uniqueOutputDir, "master.m3u8"), []byte(masterPlaylist), 0644)
}