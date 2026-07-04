package services

import (
	"bytes"
	"context"
	"fmt"
	"log"
	"mime"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

// checkAudioExists uses ffprobe to determine if the video has an audio stream
func checkAudioExists(videoPath string) (bool, error) {
	cmd := exec.Command("ffprobe",
		"-v", "error",
		"-select_streams", "a",
		"-show_entries", "stream=codec_type",
		"-of", "default=noprint_wrappers=1:nokey=1",
		videoPath,
	)

	var out bytes.Buffer
	cmd.Stdout = &out
	err := cmd.Run()
	if err != nil {
		return false, fmt.Errorf("failed to check audio: %v", err)
	}

	hasAudio := strings.Contains(out.String(), "audio")
	return hasAudio, nil
}

// processVideo checks audio and if exists, splits it and removes it from the video
func ProcessVideo(videoPath string) error {
	hasAudio, err := checkAudioExists(videoPath)
	if err != nil {
		return err
	}

	if !hasAudio {
		fmt.Println("No audio stream found.")
		return nil
	}

	// Generate output paths
	base := strings.TrimSuffix(videoPath, filepath.Ext(videoPath))
	audioPath := base + ".aac"
	videoNoAudioPath := base + "_no_audio.mp4"

	// 1. Extract audio as .aac
	cmdExtractAudio := exec.Command("ffmpeg", "-i", videoPath, "-vn", "-acodec", "copy", audioPath)
	if err := cmdExtractAudio.Run(); err != nil {
		return fmt.Errorf("failed to extract audio: %v", err)
	}
	fmt.Println("✅ Audio extracted:", audioPath)

	// 2. Create video without audio
	cmdRemoveAudio := exec.Command("ffmpeg", "-i", videoPath, "-an", "-vcodec", "copy", videoNoAudioPath)
	if err := cmdRemoveAudio.Run(); err != nil {
		return fmt.Errorf("failed to remove audio: %v", err)
	}
	fmt.Println("✅ Video without audio saved to:", videoNoAudioPath)

	return nil
}

// // Example usage
// func main() {
// 	videoPath := "sample.mp4"

// 	err := processVideo(videoPath)
// 	if err != nil {
// 		fmt.Println("❌ Error:", err)
// 	} else {
// 		fmt.Println("🎉 Processing completed successfully.")
// 	}
// }

// Paths (Update accordingly)
const (
	ffmpegPath  = "ffmpeg"
	ffprobePath = "ffprobe"
	outputDir   = "./output"
	drmKeyPath  = "./output/enc.key"
	keyInfoPath = "./output/enc.keyinfo"
)

// S3 config - will be loaded when first accessed
var defaultS3Config S3Config
var s3ConfigInitialized = false

// getEnvOrDefault gets environment variable or returns default value
func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// initS3Config initializes S3 configuration from environment variables
func initS3Config() {
	if s3ConfigInitialized {
		return
	}

	// Debug: Check what environment variables are actually set
	log.Printf("Reading environment variables:")
	log.Printf("  S3_BUCKET_NAME = '%s'", os.Getenv("S3_BUCKET_NAME"))
	log.Printf("  S3_REGION = '%s'", os.Getenv("S3_REGION"))
	log.Printf("  S3_BASE_URL = '%s'", os.Getenv("S3_BASE_URL"))
	log.Printf("  AWS_ACCESS_KEY_ID = '%s'", os.Getenv("AWS_ACCESS_KEY_ID"))

	defaultS3Config = S3Config{
		BucketName:      getEnvOrDefault("S3_BUCKET_NAME", "your-hls-bucket"),
		Region:          getEnvOrDefault("S3_REGION", "us-east-1"),
		AccessKeyID:     getEnvOrDefault("AWS_ACCESS_KEY_ID", ""),
		SecretAccessKey: getEnvOrDefault("AWS_SECRET_ACCESS_KEY", ""),
		BaseURL:         getEnvOrDefault("S3_BASE_URL", "https://d1234567890.cloudfront.net"),
	}

	s3ConfigInitialized = true
	log.Printf("S3 Configuration initialized from environment variables")
}

// SetS3Config allows runtime configuration of S3 settings
func SetS3Config(bucketName, region, accessKeyID, secretAccessKey, baseURL string) {
	defaultS3Config = S3Config{
		BucketName:      bucketName,
		Region:          region,
		AccessKeyID:     accessKeyID,
		SecretAccessKey: secretAccessKey,
		BaseURL:         baseURL,
	}
	s3ConfigInitialized = true
	log.Printf("S3 Configuration set manually")
}

// InitializeS3Config forces initialization of S3 config from environment variables
func InitializeS3Config() {
	s3ConfigInitialized = false // Force re-initialization
	initS3Config()
}

// isS3Configured checks if S3 is properly configured
func isS3Configured() bool {
	// Initialize S3 config from environment variables if not already done
	initS3Config()

	configured := defaultS3Config.BucketName != "" &&
		defaultS3Config.BucketName != "your-hls-bucket" &&
		defaultS3Config.Region != "" &&
		defaultS3Config.BaseURL != "" &&
		defaultS3Config.BaseURL != "https://d1234567890.cloudfront.net"

	// Debug logging
	log.Printf("S3 Configuration Check:")
	log.Printf("  BucketName: '%s' (valid: %t)", defaultS3Config.BucketName, defaultS3Config.BucketName != "" && defaultS3Config.BucketName != "your-hls-bucket")
	log.Printf("  Region: '%s' (valid: %t)", defaultS3Config.Region, defaultS3Config.Region != "")
	log.Printf("  BaseURL: '%s' (valid: %t)", defaultS3Config.BaseURL, defaultS3Config.BaseURL != "" && defaultS3Config.BaseURL != "https://d1234567890.cloudfront.net")
	log.Printf("  Overall configured: %t", configured)

	return configured
}

// ProgressCallback type for reporting progress
type ProgressCallback func(step string, progress int, message string)

// MAIN FUNCTION
func ProcessVideoWithDRM(videoPath string, uniqueFolder string) error {
	return ProcessVideoWithDRMProgress(videoPath, uniqueFolder, nil)
}

// ProcessVideoWithDRMProgress processes video with progress reporting
func ProcessVideoWithDRMProgress(videoPath string, uniqueFolder string, progressCallback ProgressCallback) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	os.MkdirAll(uniqueOutputDir, 0755)

	reportProgress := func(step string, progress int, message string) {
		if progressCallback != nil {
			progressCallback(step, progress, message)
		}
		fmt.Printf("[%d%%] %s: %s\n", progress, step, message)
	}

	reportProgress("initialization", 5, "Setting up processing environment...")

	// Generate DRM Key and Keyinfo
	reportProgress("drm_setup", 10, "Generating DRM keys and encryption info...")
	if err := generateDRMKey(uniqueFolder); err != nil {
		reportProgress("drm_setup", 10, fmt.Sprintf("Failed to generate DRM keys: %v", err))
		return err
	}
	reportProgress("drm_setup", 15, "DRM keys generated successfully")

	// Audio extraction is no longer needed since audio is included in video segments
	// Commenting out audio extraction step
	/*
		reportProgress("audio_extraction", 20, "Extracting audio tracks...")
		if err := extractAudioTracks(videoPath, uniqueFolder); err != nil {
			reportProgress("audio_extraction", 20, fmt.Sprintf("Failed to extract audio: %v", err))
			return err
		}
		reportProgress("audio_extraction", 35, "Audio extraction completed")
	*/

	// Extract subtitles (assume embedded or matching SRTs)
	reportProgress("subtitle_extraction", 40, "Extracting subtitles...")
	if err := extractSubtitles(videoPath, uniqueFolder); err != nil {
		reportProgress("subtitle_extraction", 40, fmt.Sprintf("Failed to extract subtitles: %v", err))
		return err
	}
	reportProgress("subtitle_extraction", 50, "Subtitle extraction completed")

	// Create HLS resolution variants
	reportProgress("hls_conversion", 55, "Converting to HLS format...")
	if err := ConvertToHLSWithDRMProgress(videoPath, uniqueFolder, func(resolution string, progress int) {
		overallProgress := 55 + (progress * 40 / 100) // Scale to 55-95%
		reportProgress("hls_conversion", overallProgress, fmt.Sprintf("Processing %s quality (%d%%)", resolution, progress))
	}); err != nil {
		reportProgress("hls_conversion", 55, fmt.Sprintf("Failed to convert to HLS: %v", err))
		return err
	}
	reportProgress("hls_conversion", 95, "HLS conversion completed")

	// Upload to S3 (optional)
	if isS3Configured() {
		reportProgress("s3_upload", 96, "Uploading files to S3...")
		s3URLs, err := uploadHLSToS3(uniqueOutputDir, uniqueFolder, func(fileName string, progress int) {
			reportProgress("s3_upload", 96+(progress*3/100), fmt.Sprintf("Uploading %s (%d%%)", fileName, progress))
		})
		if err != nil {
			log.Printf("Warning: Failed to upload to S3: %v", err)
			reportProgress("s3_upload", 96, fmt.Sprintf("S3 upload failed: %v. Files saved locally.", err))
		} else {
			reportProgress("s3_upload", 99, fmt.Sprintf("Successfully uploaded to S3. Master playlist: %s", s3URLs["master.m3u8"]))

			// Cleanup local files only after successful S3 upload
			reportProgress("cleanup", 99, "Cleaning up local files...")
			if err := cleanupLocalFiles(uniqueOutputDir); err != nil {
				log.Printf("Warning: Failed to cleanup local files: %v", err)
			} else {
				reportProgress("cleanup", 100, "Local files cleaned up successfully")
			}
		}
	} else {
		reportProgress("s3_upload", 97, "S3 not configured. Files saved locally only.")
		log.Println("Info: S3 upload skipped - not configured. Files saved locally at:", uniqueOutputDir)
	}

	reportProgress("finalization", 100, "Video processing completed successfully!")
	return nil
}

// 1️⃣ Generate AES Key + Keyinfo
func generateDRMKey(uniqueFolder string) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	uniqueDrmKeyPath := filepath.Join(uniqueOutputDir, "enc.key")
	uniqueKeyInfoPath := filepath.Join(uniqueOutputDir, "enc.keyinfo")

	// Initialize S3 config if needed
	initS3Config()

	key := []byte("0123456789012345") // 16-byte static key (in prod, use random)
	if err := os.WriteFile(uniqueDrmKeyPath, key, 0644); err != nil {
		return err
	}

	// Use actual S3/CDN URL for the key, or local server if S3 not configured
	var actualKeyURL string
	if defaultS3Config.BaseURL != "" && defaultS3Config.BaseURL != "https://d1234567890.cloudfront.net" {
		actualKeyURL = fmt.Sprintf("%s/videos/%s/enc.key", strings.TrimSuffix(defaultS3Config.BaseURL, "/"), uniqueFolder)
	} else {
		actualKeyURL = fmt.Sprintf("http://127.0.0.1:8845/output/%s/enc.key", uniqueFolder)
	}
	info := fmt.Sprintf("%s\n%s\n%s\n", actualKeyURL, uniqueDrmKeyPath, fmt.Sprintf("%x", key))
	return os.WriteFile(uniqueKeyInfoPath, []byte(info), 0644)
}

// 2️⃣ Extract Multi-Audio to .aac (handles both embedded and uploaded audio tracks)
func extractAudioTracks(video string, uniqueFolder string) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	audioOutDir := filepath.Join(uniqueOutputDir, "audio")
	os.MkdirAll(audioOutDir, 0755)

	// First, check for uploaded audio tracks
	uploadedAudioDir := filepath.Join("videos", uniqueFolder, "audio_tracks")
	hasUploadedAudio := false
	audioFiles := make(map[string]string) // language -> filepath

	if _, err := os.Stat(uploadedAudioDir); err == nil {
		// Read all audio files and their metadata
		files, err := os.ReadDir(uploadedAudioDir)
		if err == nil {
			for _, file := range files {
				if strings.HasSuffix(file.Name(), ".meta") {
					continue // Skip metadata files
				}

				// Read metadata for this audio file
				metaPath := filepath.Join(uploadedAudioDir, file.Name()+".meta")
				metaData, err := os.ReadFile(metaPath)
				if err != nil {
					continue
				}

				// Parse metadata
				lines := strings.Split(string(metaData), "\n")
				language := "eng" // default
				for _, line := range lines {
					if strings.HasPrefix(line, "language=") {
						lang := strings.TrimPrefix(line, "language=")
						// Convert language name to 3-letter code
						language = getLanguageCode(lang)
						break
					}
				}

				audioFiles[language] = filepath.Join(uploadedAudioDir, file.Name())
				hasUploadedAudio = true
			}
		}
	}

	if hasUploadedAudio {
		// Convert uploaded audio files to AAC format for HLS
		for lang, audioPath := range audioFiles {
			outputPath := filepath.Join(audioOutDir, lang+".aac")
			cmd := exec.Command(ffmpegPath,
				"-i", audioPath,
				"-c:a", "aac",
				"-b:a", "128k",
				"-ac", "2",
				outputPath,
			)
			if err := cmd.Run(); err != nil {
				log.Printf("Failed to convert audio track %s: %v", lang, err)
				continue
			}
			log.Printf("✅ Converted audio track: %s -> %s", audioPath, outputPath)
		}
	} else {
		// Fall back to extracting from video if no uploaded audio
		// Check how many audio streams exist in the video
		countCmd := exec.Command(
			ffprobePath, "-v", "error", "-select_streams", "a", "-count_frames", "-show_entries", "stream=index", "-of", "csv=p=0", video,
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

		// Extract available audio streams from video
		args := []string{ffmpegPath, "-i", video}

		// Add mapping for first audio stream (always exists if we reach here)
		args = append(args, "-map", "0:a:0?", filepath.Join(audioOutDir, "eng.aac"))

		// Add mapping for second audio stream only if it exists
		if len(audioStreams) > 1 {
			args = append(args, "-map", "0:a:1?", filepath.Join(audioOutDir, "hin.aac"))
		}

		cmd := exec.Command(args[0], args[1:]...)
		cmd.Stderr = os.Stderr
		cmd.Stdout = os.Stdout
		return cmd.Run()
	}

	return nil
}

// Helper function to convert language names to 3-letter codes
func getLanguageCode(language string) string {
	langMap := map[string]string{
		"English":    "eng",
		"Spanish":    "spa",
		"French":     "fra",
		"German":     "deu",
		"Italian":    "ita",
		"Portuguese": "por",
		"Russian":    "rus",
		"Japanese":   "jpn",
		"Korean":     "kor",
		"Chinese":    "chi",
		"Arabic":     "ara",
		"Hindi":      "hin",
	}

	if code, exists := langMap[language]; exists {
		return code
	}

	// Default to first 3 letters of language name in lowercase
	if len(language) >= 3 {
		return strings.ToLower(language[:3])
	}
	return "und" // undefined
}

// Helper function to convert 3-letter codes to language names
func getLanguageName(code string) string {
	codeMap := map[string]string{
		"eng": "English",
		"spa": "Spanish",
		"fra": "French",
		"deu": "German",
		"ita": "Italian",
		"por": "Portuguese",
		"rus": "Russian",
		"jpn": "Japanese",
		"kor": "Korean",
		"chi": "Chinese",
		"ara": "Arabic",
		"hin": "Hindi",
		"und": "Unknown",
	}

	if name, exists := codeMap[code]; exists {
		return name
	}

	// Return the code itself if not found
	return strings.ToUpper(code)
}

// 3️⃣ Extract Subtitles to .vtt (handles both embedded and uploaded subtitles)
func extractSubtitles(video string, uniqueFolder string) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	subDir := filepath.Join(uniqueOutputDir, "subs")
	os.MkdirAll(subDir, 0755)

	// First, check for uploaded subtitle files
	uploadedSubDir := filepath.Join("videos", uniqueFolder, "subtitles")
	hasUploadedSubs := false

	if _, err := os.Stat(uploadedSubDir); err == nil {
		// Read all subtitle files and their metadata
		files, err := os.ReadDir(uploadedSubDir)
		if err == nil {
			for _, file := range files {
				if strings.HasSuffix(file.Name(), ".meta") {
					continue // Skip metadata files
				}

				// Read metadata for this subtitle file
				metaPath := filepath.Join(uploadedSubDir, file.Name()+".meta")
				metaData, err := os.ReadFile(metaPath)
				if err != nil {
					continue
				}

				// Parse metadata
				lines := strings.Split(string(metaData), "\n")
				language := "eng" // default
				for _, line := range lines {
					if strings.HasPrefix(line, "language=") {
						lang := strings.TrimPrefix(line, "language=")
						// Convert language name to 3-letter code
						language = getLanguageCode(lang)
						break
					}
				}

				// Convert subtitle to WebVTT format (required for HLS)
				inputPath := filepath.Join(uploadedSubDir, file.Name())
				outputPath := filepath.Join(subDir, language+".vtt")

				if err := convertSubtitleToVTT(inputPath, outputPath); err != nil {
					log.Printf("Failed to convert subtitle %s: %v", language, err)
					continue
				}

				hasUploadedSubs = true
				log.Printf("✅ Converted subtitle: %s -> %s", inputPath, outputPath)
			}
		}
	}

	// If no uploaded subtitles, try to extract from video
	if !hasUploadedSubs {
		// Try to extract embedded subtitles from video
		cmd := exec.Command(ffmpegPath,
			"-i", video,
			"-map", "0:s:0?", filepath.Join(subDir, "eng.vtt"),
			"-map", "0:s:1?", filepath.Join(subDir, "hin.vtt"),
		)

		// Run the command, but don't fail if no subtitles exist
		if err := cmd.Run(); err != nil {
			log.Printf("No embedded subtitles found in video (this is normal)")
		}
	}

	return nil
}

// convertSubtitleToVTT converts various subtitle formats to WebVTT
func convertSubtitleToVTT(inputPath, outputPath string) error {
	// Get file extension
	ext := strings.ToLower(filepath.Ext(inputPath))

	// If already VTT, just copy
	if ext == ".vtt" {
		input, err := os.ReadFile(inputPath)
		if err != nil {
			return err
		}
		return os.WriteFile(outputPath, input, 0644)
	}

	// Use ffmpeg to convert other formats to VTT
	cmd := exec.Command(ffmpegPath,
		"-i", inputPath,
		"-c:s", "webvtt",
		outputPath,
	)

	return cmd.Run()
}

// HLS Progress Callback type
type HLSProgressCallback func(resolution string, progress int)

// 4️⃣ Convert to HLS + DRM
func ConvertToHLSWithDRM(video string, uniqueFolder string) error {
	return ConvertToHLSWithDRMProgress(video, uniqueFolder, nil)
}

// ConvertToHLSWithDRMProgress converts to HLS with progress reporting
func ConvertToHLSWithDRMProgress(video string, uniqueFolder string, progressCallback HLSProgressCallback) error {
	uniqueOutputDir := filepath.Join(outputDir, uniqueFolder)
	uniqueKeyInfoPath := filepath.Join(uniqueOutputDir, "enc.keyinfo")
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

	// Audio is now included in video segments, so we don't need separate audio tracks
	// Commenting out audio track references in master playlist
	/*
		audioDir := filepath.Join(uniqueOutputDir, "audio")
		if files, err := os.ReadDir(audioDir); err == nil {
			audioGroups := []string{}
			defaultAudio := ""

			for _, file := range files {
				if strings.HasSuffix(file.Name(), ".aac") {
					langCode := strings.TrimSuffix(file.Name(), ".aac")
					langName := getLanguageName(langCode)
					isDefault := "NO"
					autoSelect := "NO"

					if langCode == "eng" || defaultAudio == "" {
						isDefault = "YES"
						autoSelect = "YES"
						defaultAudio = langCode
					}

					masterPlaylist += fmt.Sprintf(
						"#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"audio\",LANGUAGE=\"%s\",NAME=\"%s\",DEFAULT=%s,AUTOSELECT=%s,URI=\"audio/%s.aac\"\n",
						langCode, langName, isDefault, autoSelect, langCode,
					)
					audioGroups = append(audioGroups, langCode)
				}
			}
		}
	*/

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

	for i, res := range resolutions {
		resDir := filepath.Join(uniqueOutputDir, res.Name)
		os.MkdirAll(resDir, 0755)

		outPath := filepath.Join(resDir, "index.m3u8")

		// Report progress at start of each resolution
		if progressCallback != nil {
			progress := (i * 100) / len(resolutions)
			progressCallback(res.Name, progress)
		}

		cmd := exec.Command(
			ffmpegPath, "-i", video,
			"-vf", fmt.Sprintf("scale=w=%d:h=%d", res.Width, res.Height),
			"-c:v", "libx264",
			"-b:v", res.Bitrate,
			"-c:a", "aac", // Encode audio as AAC
			"-b:a", "128k", // Audio bitrate
			"-ac", "2", // Stereo audio
			"-ar", "48000", // Sample rate 48kHz
			"-hls_time", "6",
			"-hls_key_info_file", uniqueKeyInfoPath,
			"-hls_playlist_type", "vod",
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

		// Append to master.m3u8 with subtitle groups (audio is now in video segments)
		masterPlaylist += fmt.Sprintf(
			"#EXT-X-STREAM-INF:BANDWIDTH=%s,RESOLUTION=%dx%d,SUBTITLES=\"subs\"\n%s/index.m3u8\n",
			res.Bitrate, res.Width, res.Height, res.Name,
		)
	}

	// Write master.m3u8
	return os.WriteFile(filepath.Join(uniqueOutputDir, "master.m3u8"), []byte(masterPlaylist), 0644)
}

// S3 Upload Progress Callback
type S3ProgressCallback func(fileName string, progress int)

// uploadHLSToS3 uploads all HLS files to S3 bucket
func uploadHLSToS3(localDir, uniqueFolder string, progressCallback S3ProgressCallback) (map[string]string, error) {
	// Initialize S3 config from environment variables if not already done
	initS3Config()

	// Log configuration status
	if defaultS3Config.AccessKeyID == "" || defaultS3Config.SecretAccessKey == "" {
		log.Println("Info: Using AWS default credential chain (no explicit credentials set)")
	}

	// Initialize AWS config
	var cfg aws.Config
	var err error

	if defaultS3Config.AccessKeyID != "" && defaultS3Config.SecretAccessKey != "" {
		// Use explicit credentials
		cfg, err = config.LoadDefaultConfig(context.TODO(),
			config.WithRegion(defaultS3Config.Region),
			config.WithCredentialsProvider(aws.NewCredentialsCache(
				aws.CredentialsProviderFunc(func(ctx context.Context) (aws.Credentials, error) {
					return aws.Credentials{
						AccessKeyID:     defaultS3Config.AccessKeyID,
						SecretAccessKey: defaultS3Config.SecretAccessKey,
					}, nil
				}),
			)),
		)
	} else {
		// Use default credential chain
		cfg, err = config.LoadDefaultConfig(context.TODO(), config.WithRegion(defaultS3Config.Region))
	}

	if err != nil {
		return nil, fmt.Errorf("failed to load AWS config: %v", err)
	}

	client := s3.NewFromConfig(cfg)
	s3URLs := make(map[string]string)

	// Get all files to upload
	files, err := getAllFiles(localDir)
	if err != nil {
		return nil, fmt.Errorf("failed to list files: %v", err)
	}

	totalFiles := len(files)
	uploadedFiles := 0

	for _, filePath := range files {
		// Get relative path from the local directory
		relPath, err := filepath.Rel(localDir, filePath)
		if err != nil {
			return nil, fmt.Errorf("failed to get relative path: %v", err)
		}

		// S3 key format: videos/{uniqueFolder}/{relativePath}
		s3Key := fmt.Sprintf("videos/%s/%s", uniqueFolder, strings.ReplaceAll(relPath, "\\", "/"))

		// Upload file
		if err := uploadFileToS3(client, filePath, s3Key); err != nil {
			return nil, fmt.Errorf("failed to upload %s: %v", relPath, err)
		}

		// Generate public URL
		publicURL := fmt.Sprintf("%s/%s", strings.TrimSuffix(defaultS3Config.BaseURL, "/"), s3Key)
		s3URLs[relPath] = publicURL

		uploadedFiles++
		progress := (uploadedFiles * 100) / totalFiles

		if progressCallback != nil {
			progressCallback(relPath, progress)
		}

		log.Printf("Uploaded: %s -> %s", relPath, publicURL)
	}

	return s3URLs, nil
}

// uploadFileToS3 uploads a single file to S3
func uploadFileToS3(client *s3.Client, filePath, s3Key string) error {
	file, err := os.Open(filePath)
	if err != nil {
		return fmt.Errorf("failed to open file: %v", err)
	}
	defer file.Close()

	// Determine content type
	contentType := mime.TypeByExtension(filepath.Ext(filePath))
	if contentType == "" {
		contentType = "application/octet-stream"
	}

	// Special handling for HLS files
	switch filepath.Ext(filePath) {
	case ".m3u8":
		contentType = "application/vnd.apple.mpegurl"
	case ".ts":
		contentType = "video/mp2t"
	case ".key":
		contentType = "application/octet-stream"
	}

	// Upload to S3
	_, err = client.PutObject(context.TODO(), &s3.PutObjectInput{
		Bucket:      aws.String(defaultS3Config.BucketName),
		Key:         aws.String(s3Key),
		Body:        file,
		ContentType: aws.String(contentType),
		// Note: ACL is managed via bucket policy for security
	})

	return err
}

// getAllFiles recursively gets all files in a directory
func getAllFiles(dir string) ([]string, error) {
	var files []string

	err := filepath.Walk(dir, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}
		if !info.IsDir() {
			files = append(files, path)
		}
		return nil
	})

	return files, err
}

// cleanupLocalFiles removes the entire local output directory
func cleanupLocalFiles(localDir string) error {
	if _, err := os.Stat(localDir); os.IsNotExist(err) {
		// Directory doesn't exist, nothing to clean
		return nil
	}

	log.Printf("Cleaning up local directory: %s", localDir)
	return os.RemoveAll(localDir)
}
