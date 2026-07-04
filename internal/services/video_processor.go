package services

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	ffmpeg "github.com/u2takey/ffmpeg-go"
)

// VideoProcessor handles video processing operations using FFmpeg
type VideoProcessor struct {
	s3Service         *S3Service
	tempDir           string
	outputDir         string
	maxConcurrentJobs int
	runningJobs       map[string]*ProcessingJob
	jobsMutex         sync.RWMutex
}

// VideoQuality represents different video quality settings
type VideoQuality struct {
	Name         string
	Width        int
	Height       int
	VideoBitrate string
	AudioBitrate string
}

// ProcessingJob represents a video processing job
type ProcessingJob struct {
	VideoID       string                 `json:"videoId"`
	Status        string                 `json:"status"`
	Progress      int                    `json:"progress"`
	Message       string                 `json:"message"`
	StartedAt     time.Time              `json:"startedAt"`
	CompletedAt   *time.Time             `json:"completedAt,omitempty"`
	ErrorMessage  string                 `json:"errorMessage,omitempty"`
	Result        *ProcessingResult      `json:"result,omitempty"`
	ProgressChan  chan ProgressUpdate    `json:"-"`
	CancelChan    chan bool              `json:"-"`
}

// ProcessingResult represents the result of video processing
type ProcessingResult struct {
	VideoID      string                   `json:"videoId"`
	Metadata     *VideoProcessorMetadata  `json:"metadata"`
	HLSOutputs   []HLSOutput              `json:"hlsOutputs"`
	MasterPlaylist string                 `json:"masterPlaylist,omitempty"`
	ThumbnailURL string                   `json:"thumbnailUrl,omitempty"`
	AudioURL     string                   `json:"audioUrl,omitempty"`
	Subtitles    []SubtitleOutput         `json:"subtitles,omitempty"`
	ProcessingTime time.Duration          `json:"processingTime"`
}

// VideoProcessorMetadata represents video file metadata for processing
type VideoProcessorMetadata struct {
	Duration    float64 `json:"duration"`
	Width       int     `json:"width"`
	Height      int     `json:"height"`
	Bitrate     int     `json:"bitrate"`
	Format      string  `json:"format"`
	Size        int64   `json:"size"`
	HasAudio    bool    `json:"hasAudio"`
	AudioTracks int     `json:"audioTracks"`
	Codec       string  `json:"codec"`
	FrameRate   float64 `json:"frameRate"`
}

// HLSOutput represents HLS conversion output
type HLSOutput struct {
	Quality      string   `json:"quality"`
	PlaylistURL  string   `json:"playlistUrl"`
	SegmentURLs  []string `json:"segmentUrls"`
	SegmentCount int      `json:"segmentCount"`
}

// SubtitleOutput represents processed subtitle output
type SubtitleOutput struct {
	Language string `json:"language"`
	URL      string `json:"url"`
	Format   string `json:"format"`
}

// ProgressUpdate represents a progress update
type ProgressUpdate struct {
	Progress int    `json:"progress"`
	Message  string `json:"message"`
}

// VideoProcessRequest represents a video processing request
type VideoProcessRequest struct {
	VideoID       string                      `json:"videoId"`
	VideoPath     string                      `json:"videoPath"`
	Title         string                      `json:"title"`
	Description   string                      `json:"description"`
	CourseID      string                      `json:"courseId"`
	Qualities     []string                    `json:"qualities"`
	EnableHLS     bool                        `json:"enableHLS"`
	ExtractAudio  bool                        `json:"extractAudio"`
	ThumbnailTime string                      `json:"thumbnailTime"`
	Subtitles     []ProcessorSubtitleFile     `json:"subtitles"`
}

// ProcessorSubtitleFile represents a subtitle file for processing
type ProcessorSubtitleFile struct {
	Language string `json:"language"`
	Path     string `json:"path"`
	Content  string `json:"content"`
}

// Predefined video qualities
var videoQualities = map[string]VideoQuality{
	"360p":  {Name: "360p", Width: 640, Height: 360, VideoBitrate: "800k", AudioBitrate: "96k"},
	"480p":  {Name: "480p", Width: 854, Height: 480, VideoBitrate: "1200k", AudioBitrate: "128k"},
	"720p":  {Name: "720p", Width: 1280, Height: 720, VideoBitrate: "2500k", AudioBitrate: "128k"},
	"1080p": {Name: "1080p", Width: 1920, Height: 1080, VideoBitrate: "4500k", AudioBitrate: "192k"},
	"1440p": {Name: "1440p", Width: 2560, Height: 1440, VideoBitrate: "8000k", AudioBitrate: "192k"},
	"2160p": {Name: "2160p", Width: 3840, Height: 2160, VideoBitrate: "15000k", AudioBitrate: "192k"},
}

// Job statuses
const (
	StatusPending    = "pending"
	StatusProcessing = "processing"
	StatusCompleted  = "completed"
	StatusFailed     = "failed"
	StatusCancelled  = "cancelled"
)

// NewVideoProcessor creates a new video processor instance
func NewVideoProcessor(s3Service *S3Service) *VideoProcessor {
	tempDir := os.TempDir()
	outputDir := filepath.Join(tempDir, "video_output")
	
	// Create directories
	os.MkdirAll(tempDir, 0755)
	os.MkdirAll(outputDir, 0755)
	
	return &VideoProcessor{
		s3Service:         s3Service,
		tempDir:           tempDir,
		outputDir:         outputDir,
		maxConcurrentJobs: 3,
		runningJobs:       make(map[string]*ProcessingJob),
	}
}

// ProcessVideo processes a video with the specified options
func (vp *VideoProcessor) ProcessVideo(ctx context.Context, req *VideoProcessRequest) (*ProcessingJob, error) {
	// Check if job already exists
	vp.jobsMutex.RLock()
	if existingJob, exists := vp.runningJobs[req.VideoID]; exists {
		vp.jobsMutex.RUnlock()
		return existingJob, nil
	}
	vp.jobsMutex.RUnlock()

	// Create new job
	job := &ProcessingJob{
		VideoID:      req.VideoID,
		Status:       StatusPending,
		Progress:     0,
		Message:      "Job queued for processing",
		StartedAt:    time.Now(),
		ProgressChan: make(chan ProgressUpdate, 100),
		CancelChan:   make(chan bool, 1),
	}

	// Store job
	vp.jobsMutex.Lock()
	vp.runningJobs[req.VideoID] = job
	vp.jobsMutex.Unlock()

	// Start processing in background
	go vp.processVideoAsync(ctx, req, job)

	return job, nil
}

// processVideoAsync handles the actual video processing
func (vp *VideoProcessor) processVideoAsync(ctx context.Context, req *VideoProcessRequest, job *ProcessingJob) {
	defer func() {
		if r := recover(); r != nil {
			job.Status = StatusFailed
			job.ErrorMessage = fmt.Sprintf("Processing panic: %v", r)
			job.Progress = 0
		}
		
		// Clean up job after some time
		go func() {
			time.Sleep(1 * time.Hour)
			vp.jobsMutex.Lock()
			delete(vp.runningJobs, req.VideoID)
			vp.jobsMutex.Unlock()
		}()
	}()

	job.Status = StatusProcessing
	job.Message = "Starting video processing"
	job.Progress = 5

	startTime := time.Now()
	workDir := filepath.Join(vp.tempDir, req.VideoID)
	outputDir := filepath.Join(vp.outputDir, req.VideoID)

	// Create working directories
	if err := os.MkdirAll(workDir, 0755); err != nil {
		job.Status = StatusFailed
		job.ErrorMessage = fmt.Sprintf("Failed to create work directory: %v", err)
		return
	}

	if err := os.MkdirAll(outputDir, 0755); err != nil {
		job.Status = StatusFailed
		job.ErrorMessage = fmt.Sprintf("Failed to create output directory: %v", err)
		return
	}

	// Step 1: Extract metadata
	job.Message = "Extracting video metadata"
	job.Progress = 10
	metadata, err := vp.extractMetadata(req.VideoPath)
	if err != nil {
		job.Status = StatusFailed
		job.ErrorMessage = fmt.Sprintf("Failed to extract metadata: %v", err)
		return
	}

	// Step 2: Generate thumbnail
	job.Message = "Generating thumbnail"
	job.Progress = 20
	thumbnailPath := filepath.Join(outputDir, "thumbnail.jpg")
	if err := vp.generateThumbnail(req.VideoPath, thumbnailPath, req.ThumbnailTime); err != nil {
		job.ErrorMessage = fmt.Sprintf("Warning: Failed to generate thumbnail: %v", err)
	}

	// Step 3: Extract audio if needed
	var audioPath string
	if req.ExtractAudio || !metadata.HasAudio {
		job.Message = "Extracting audio"
		job.Progress = 30
		audioPath = filepath.Join(outputDir, "audio.m4a")
		if err := vp.extractAudio(req.VideoPath, audioPath); err != nil {
			job.ErrorMessage = fmt.Sprintf("Warning: Failed to extract audio: %v", err)
		}
	}

	// Step 4: Process subtitles
	var subtitleOutputs []SubtitleOutput
	if len(req.Subtitles) > 0 {
		job.Message = "Processing subtitles"
		job.Progress = 35
		subtitleOutputs, err = vp.processSubtitles(req.Subtitles, outputDir)
		if err != nil {
			job.ErrorMessage = fmt.Sprintf("Warning: Failed to process subtitles: %v", err)
		}
	}

	// Step 5: Convert to HLS
	var hlsOutputs []HLSOutput
	if req.EnableHLS && len(req.Qualities) > 0 {
		job.Message = "Converting to HLS format"
		job.Progress = 40
		
		totalQualities := len(req.Qualities)
		for i, quality := range req.Qualities {
			// Check for cancellation
			select {
			case <-job.CancelChan:
				job.Status = StatusCancelled
				job.Message = "Processing cancelled"
				vp.cleanup([]string{workDir, outputDir})
				return
			default:
			}

			if _, exists := videoQualities[quality]; !exists {
				continue
			}

			job.Message = fmt.Sprintf("Processing %s quality (%d/%d)", quality, i+1, totalQualities)
			progress := 40 + (i*40)/totalQualities
			job.Progress = progress

			hlsOutput, err := vp.convertToHLS(req.VideoPath, outputDir, quality)
			if err != nil {
				job.ErrorMessage = fmt.Sprintf("Warning: Failed to convert %s quality: %v", quality, err)
				continue
			}

			hlsOutputs = append(hlsOutputs, hlsOutput)
		}
	}

	// Step 6: Create master playlist
	var masterPlaylistURL string
	if len(hlsOutputs) > 1 {
		job.Message = "Creating master playlist"
		job.Progress = 85
		masterPlaylistPath := filepath.Join(outputDir, "master.m3u8")
		if err := vp.createMasterPlaylist(hlsOutputs, masterPlaylistPath); err != nil {
			job.ErrorMessage = fmt.Sprintf("Warning: Failed to create master playlist: %v", err)
		}
	}

	// Step 7: Upload to S3
	job.Message = "Uploading processed files"
	job.Progress = 90

	result := &ProcessingResult{
		VideoID:        req.VideoID,
		Metadata:       metadata,
		HLSOutputs:     hlsOutputs,
		ProcessingTime: time.Since(startTime),
	}

	if vp.s3Service != nil {
		baseKey := fmt.Sprintf("videos/processed/%s", req.VideoID)
		
		// Upload thumbnail
		if thumbnailPath != "" {
			if url, err := vp.s3Service.UploadFileFromPath(ctx, thumbnailPath, baseKey+"/thumbnail.jpg"); err == nil {
				result.ThumbnailURL = url
			}
		}
		
		// Upload audio
		if audioPath != "" {
			if url, err := vp.s3Service.UploadFileFromPath(ctx, audioPath, baseKey+"/audio.m4a"); err == nil {
				result.AudioURL = url
			}
		}
		
		// Upload HLS files
		for i, hlsOutput := range hlsOutputs {
			qualityKey := fmt.Sprintf("%s/%s", baseKey, hlsOutput.Quality)
			
			// Upload playlist
			playlistPath := filepath.Join(outputDir, hlsOutput.Quality, "playlist.m3u8")
			if url, err := vp.s3Service.UploadFileFromPath(ctx, playlistPath, qualityKey+"/playlist.m3u8"); err == nil {
				result.HLSOutputs[i].PlaylistURL = url
			}
			
			// Upload segments
			segmentDir := filepath.Join(outputDir, hlsOutput.Quality)
			if files, err := filepath.Glob(filepath.Join(segmentDir, "*.ts")); err == nil {
				for _, segmentFile := range files {
					segmentName := filepath.Base(segmentFile)
					segmentKey := fmt.Sprintf("%s/%s", qualityKey, segmentName)
					if url, err := vp.s3Service.UploadFileFromPath(ctx, segmentFile, segmentKey); err == nil {
						result.HLSOutputs[i].SegmentURLs = append(result.HLSOutputs[i].SegmentURLs, url)
					}
				}
			}
		}
		
		// Upload master playlist
		if masterPlaylistURL != "" {
			masterPlaylistPath := filepath.Join(outputDir, "master.m3u8")
			if url, err := vp.s3Service.UploadFileFromPath(ctx, masterPlaylistPath, baseKey+"/master.m3u8"); err == nil {
				result.MasterPlaylist = url
			}
		}
		
		// Upload subtitles
		for _, subtitle := range subtitleOutputs {
			subtitleKey := fmt.Sprintf("%s/subtitles/%s.vtt", baseKey, subtitle.Language)
			subtitlePath := filepath.Join(outputDir, "subtitles", subtitle.Language+".vtt")
			if url, err := vp.s3Service.UploadFileFromPath(ctx, subtitlePath, subtitleKey); err == nil {
				subtitle.URL = url
			}
		}
		result.Subtitles = subtitleOutputs
	}

	// Step 8: Complete processing
	job.Status = StatusCompleted
	job.Message = "Video processing completed successfully"
	job.Progress = 100
	job.Result = result
	completedAt := time.Now()
	job.CompletedAt = &completedAt

	// Cleanup temporary files
	go vp.cleanup([]string{workDir, outputDir})
}

// extractMetadata extracts video metadata using FFprobe
func (vp *VideoProcessor) extractMetadata(videoPath string) (*VideoProcessorMetadata, error) {
	// Use ffprobe to get video information
	probeData, err := ffmpeg.Probe(videoPath)
	if err != nil {
		return nil, fmt.Errorf("failed to probe video: %w", err)
	}

	var metadata VideoProcessorMetadata
	
	// Parse probe data (this is a simplified version)
	// In a real implementation, you would parse the JSON response properly
	if strings.Contains(probeData, "duration") {
		// Extract duration, format, etc. from probe data
		// This is a simplified approach - you should use proper JSON parsing
		metadata.Format = "video"
		metadata.HasAudio = strings.Contains(probeData, "audio")
		metadata.Size = 0 // Get from file info
		
		// Get file size
		if info, err := os.Stat(videoPath); err == nil {
			metadata.Size = info.Size()
		}
	}

	return &metadata, nil
}

// generateThumbnail generates a thumbnail from the video
func (vp *VideoProcessor) generateThumbnail(videoPath, outputPath, timeOffset string) error {
	if timeOffset == "" {
		timeOffset = "00:00:10"
	}

	err := ffmpeg.Input(videoPath, ffmpeg.KwArgs{"ss": timeOffset}).
		Output(outputPath, ffmpeg.KwArgs{
			"vframes": 1,
			"q:v":     2,
		}).
		OverWriteOutput().
		Run()

	if err != nil {
		return fmt.Errorf("failed to generate thumbnail: %w", err)
	}

	return nil
}

// extractAudio extracts audio from video
func (vp *VideoProcessor) extractAudio(videoPath, outputPath string) error {
	err := ffmpeg.Input(videoPath).
		Output(outputPath, ffmpeg.KwArgs{
			"vn":    "",
			"acodec": "aac",
			"ab":     "128k",
		}).
		OverWriteOutput().
		Run()

	if err != nil {
		return fmt.Errorf("failed to extract audio: %w", err)
	}

	return nil
}

// convertToHLS converts video to HLS format for a specific quality
func (vp *VideoProcessor) convertToHLS(videoPath, outputDir, qualityName string) (HLSOutput, error) {
	quality, exists := videoQualities[qualityName]
	if !exists {
		return HLSOutput{}, fmt.Errorf("unsupported quality: %s", qualityName)
	}

	qualityDir := filepath.Join(outputDir, qualityName)
	if err := os.MkdirAll(qualityDir, 0755); err != nil {
		return HLSOutput{}, fmt.Errorf("failed to create quality directory: %w", err)
	}

	playlistPath := filepath.Join(qualityDir, "playlist.m3u8")
	segmentPattern := filepath.Join(qualityDir, "segment_%03d.ts")

	// Convert to HLS
	err := ffmpeg.Input(videoPath).
		Output(playlistPath, ffmpeg.KwArgs{
			"c:v":                "libx264",
			"c:a":                "aac",
			"b:v":                quality.VideoBitrate,
			"b:a":                quality.AudioBitrate,
			"s":                  fmt.Sprintf("%dx%d", quality.Width, quality.Height),
			"hls_time":           10,
			"hls_playlist_type":  "vod",
			"hls_segment_filename": segmentPattern,
			"preset":             "medium",
			"crf":                23,
		}).
		OverWriteOutput().
		Run()

	if err != nil {
		return HLSOutput{}, fmt.Errorf("failed to convert to HLS: %w", err)
	}

	// Count segments
	segmentFiles, _ := filepath.Glob(filepath.Join(qualityDir, "*.ts"))
	segmentCount := len(segmentFiles)

	return HLSOutput{
		Quality:      qualityName,
		SegmentCount: segmentCount,
	}, nil
}

// processSubtitles processes subtitle files
func (vp *VideoProcessor) processSubtitles(subtitles []ProcessorSubtitleFile, outputDir string) ([]SubtitleOutput, error) {
	subtitleDir := filepath.Join(outputDir, "subtitles")
	if err := os.MkdirAll(subtitleDir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create subtitle directory: %w", err)
	}

	var outputs []SubtitleOutput
	for _, subtitle := range subtitles {
		outputPath := filepath.Join(subtitleDir, subtitle.Language+".vtt")
		
		// Convert SRT to VTT if needed
		content := subtitle.Content
		if strings.HasSuffix(subtitle.Path, ".srt") {
			content = vp.convertSRTToVTT(content)
		}

		if err := os.WriteFile(outputPath, []byte(content), 0644); err != nil {
			continue
		}

		outputs = append(outputs, SubtitleOutput{
			Language: subtitle.Language,
			Format:   "vtt",
		})
	}

	return outputs, nil
}

// convertSRTToVTT converts SRT subtitle format to VTT
func (vp *VideoProcessor) convertSRTToVTT(srtContent string) string {
	vttContent := "WEBVTT\n\n"
	
	// Replace SRT timestamps with VTT format
	timestampRegex := regexp.MustCompile(`(\d{2}):(\d{2}):(\d{2}),(\d{3})`)
	vttContent += timestampRegex.ReplaceAllString(srtContent, "$1:$2:$3.$4")
	
	return vttContent
}

// createMasterPlaylist creates a master playlist for adaptive streaming
func (vp *VideoProcessor) createMasterPlaylist(hlsOutputs []HLSOutput, outputPath string) error {
	content := "#EXTM3U\n#EXT-X-VERSION:3\n\n"
	
	for _, output := range hlsOutputs {
		quality := videoQualities[output.Quality]
		bandwidth := vp.calculateBandwidth(quality.VideoBitrate, quality.AudioBitrate)
		
		content += fmt.Sprintf("#EXT-X-STREAM-INF:BANDWIDTH=%d,RESOLUTION=%dx%d\n", 
			bandwidth, quality.Width, quality.Height)
		content += fmt.Sprintf("%s/playlist.m3u8\n\n", output.Quality)
	}

	return os.WriteFile(outputPath, []byte(content), 0644)
}

// calculateBandwidth calculates bandwidth from bitrate strings
func (vp *VideoProcessor) calculateBandwidth(videoBitrate, audioBitrate string) int {
	video := vp.parseBitrate(videoBitrate)
	audio := vp.parseBitrate(audioBitrate)
	return video + audio
}

// parseBitrate parses bitrate string (e.g., "800k" -> 800000)
func (vp *VideoProcessor) parseBitrate(bitrate string) int {
	if strings.HasSuffix(bitrate, "k") {
		if val, err := strconv.Atoi(strings.TrimSuffix(bitrate, "k")); err == nil {
			return val * 1000
		}
	}
	if val, err := strconv.Atoi(bitrate); err == nil {
		return val
	}
	return 0
}

// GetJobStatus returns the status of a processing job
func (vp *VideoProcessor) GetJobStatus(videoID string) (*ProcessingJob, bool) {
	vp.jobsMutex.RLock()
	defer vp.jobsMutex.RUnlock()
	
	job, exists := vp.runningJobs[videoID]
	return job, exists
}

// CancelJob cancels a processing job
func (vp *VideoProcessor) CancelJob(videoID string) bool {
	vp.jobsMutex.RLock()
	job, exists := vp.runningJobs[videoID]
	vp.jobsMutex.RUnlock()
	
	if !exists || job.Status == StatusCompleted || job.Status == StatusFailed {
		return false
	}
	
	select {
	case job.CancelChan <- true:
		return true
	default:
		return false
	}
}

// cleanup removes temporary directories
func (vp *VideoProcessor) cleanup(directories []string) {
	for _, dir := range directories {
		os.RemoveAll(dir)
	}
}

// GetSupportedQualities returns supported video qualities
func (vp *VideoProcessor) GetSupportedQualities() map[string]VideoQuality {
	return videoQualities
}