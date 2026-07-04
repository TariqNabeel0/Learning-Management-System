package services

import (
	"bytes"
	"context"
	"encoding/base64"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/google/uuid"
)

// S3Service handles file uploads to AWS S3
type S3Service struct {
	client     *s3.Client
	bucketName string
	region     string
	baseURL    string
}

// S3Config represents S3 configuration
type S3Config struct {
	BucketName      string
	Region          string
	AccessKeyID     string
	SecretAccessKey string
	BaseURL         string // CloudFront URL or S3 bucket URL
}

// NewS3Service creates a new S3 service instance
func NewS3Service(cfg S3Config) (*S3Service, error) {
	// Load AWS configuration with credentials
	awsCfg, err := config.LoadDefaultConfig(context.TODO(),
		config.WithRegion(cfg.Region),
		config.WithCredentialsProvider(credentials.NewStaticCredentialsProvider(
			cfg.AccessKeyID,
			cfg.SecretAccessKey,
			"",
		)),
	)
	if err != nil {
		return nil, fmt.Errorf("failed to load AWS config: %w", err)
	}

	// Create S3 client
	client := s3.NewFromConfig(awsCfg)

	// Determine base URL if not provided
	baseURL := cfg.BaseURL
	if baseURL == "" {
		baseURL = fmt.Sprintf("https://%s.s3.%s.amazonaws.com", cfg.BucketName, cfg.Region)
	}

	return &S3Service{
		client:     client,
		bucketName: cfg.BucketName,
		region:     cfg.Region,
		baseURL:    baseURL,
	}, nil
}

// UploadImage uploads an image file to S3
func (s *S3Service) UploadImage(ctx context.Context, file multipart.File, header *multipart.FileHeader, folder string) (string, error) {
	// Validate file type
	if !isValidImageType(header.Filename) {
		return "", fmt.Errorf("invalid file type. Only JPG, JPEG, PNG, GIF, and WebP are allowed")
	}

	// Validate file size (max 10MB)
	if header.Size > 10*1024*1024 {
		return "", fmt.Errorf("file size exceeds 10MB limit")
	}

	// Read file content
	fileBytes, err := io.ReadAll(file)
	if err != nil {
		return "", fmt.Errorf("failed to read file: %w", err)
	}

	// Detect content type
	contentType := http.DetectContentType(fileBytes)

	// Generate unique filename
	ext := filepath.Ext(header.Filename)
	filename := fmt.Sprintf("%s/%s%s", folder, uuid.New().String(), ext)

	// Upload to S3
	_, err = s.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:        aws.String(s.bucketName),
		Key:           aws.String(filename),
		Body:          bytes.NewReader(fileBytes),
		ContentType:   aws.String(contentType),
		CacheControl:  aws.String("max-age=31536000"), // 1 year cache
		ContentLength: aws.Int64(header.Size),
	})
	if err != nil {
		return "", fmt.Errorf("failed to upload to S3: %w", err)
	}

	// Return the full URL
	return fmt.Sprintf("%s/%s", s.baseURL, filename), nil
}

// UploadFile uploads a generic file to S3
func (s *S3Service) UploadFile(ctx context.Context, file multipart.File, header *multipart.FileHeader, folder string, allowedTypes []string) (string, error) {
	// Validate file type if allowed types are specified
	if len(allowedTypes) > 0 {
		ext := strings.ToLower(filepath.Ext(header.Filename))
		valid := false
		for _, allowedExt := range allowedTypes {
			if ext == allowedExt {
				valid = true
				break
			}
		}
		if !valid {
			return "", fmt.Errorf("invalid file type. Allowed types: %v", allowedTypes)
		}
	}

	// Validate file size (max 50MB for generic files)
	if header.Size > 50*1024*1024 {
		return "", fmt.Errorf("file size exceeds 50MB limit")
	}

	// Read file content
	fileBytes, err := io.ReadAll(file)
	if err != nil {
		return "", fmt.Errorf("failed to read file: %w", err)
	}

	// Detect content type
	contentType := getContentType(header.Filename)

	// Generate unique filename
	ext := filepath.Ext(header.Filename)
	filename := fmt.Sprintf("%s/%s%s", folder, uuid.New().String(), ext)

	// Upload to S3
	_, err = s.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:        aws.String(s.bucketName),
		Key:           aws.String(filename),
		Body:          bytes.NewReader(fileBytes),
		ContentType:   aws.String(contentType),
		CacheControl:  aws.String("max-age=31536000"), // 1 year cache
		ContentLength: aws.Int64(header.Size),
		Metadata: map[string]string{
			"original-filename": header.Filename,
			"upload-date":       time.Now().Format(time.RFC3339),
		},
	})
	if err != nil {
		return "", fmt.Errorf("failed to upload to S3: %w", err)
	}

	// Return the full URL
	return fmt.Sprintf("%s/%s", s.baseURL, filename), nil
}

// DeleteFile deletes a file from S3
func (s *S3Service) DeleteFile(ctx context.Context, fileURL string) error {
	// Extract key from URL
	key := strings.TrimPrefix(fileURL, s.baseURL+"/")

	_, err := s.client.DeleteObject(ctx, &s3.DeleteObjectInput{
		Bucket: aws.String(s.bucketName),
		Key:    aws.String(key),
	})
	if err != nil {
		return fmt.Errorf("failed to delete file from S3: %w", err)
	}

	return nil
}

// GeneratePresignedURL generates a presigned URL for temporary access
func (s *S3Service) GeneratePresignedURL(ctx context.Context, key string, expiration time.Duration) (string, error) {
	presignClient := s3.NewPresignClient(s.client)

	request, err := presignClient.PresignGetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(s.bucketName),
		Key:    aws.String(key),
	}, func(opts *s3.PresignOptions) {
		opts.Expires = expiration
	})
	if err != nil {
		return "", fmt.Errorf("failed to generate presigned URL: %w", err)
	}

	return request.URL, nil
}

// UploadBase64Image uploads a base64 encoded image to S3
func (s *S3Service) UploadBase64Image(ctx context.Context, base64Data string, folder string) (string, error) {
	// Remove data URL prefix if present
	if idx := strings.Index(base64Data, ","); idx != -1 {
		base64Data = base64Data[idx+1:]
	}

	// Decode base64
	imageData, err := base64.StdEncoding.DecodeString(base64Data)
	if err != nil {
		return "", fmt.Errorf("failed to decode base64: %w", err)
	}

	// Detect content type
	contentType := http.DetectContentType(imageData)
	ext := getExtensionFromMimeType(contentType)

	// Generate unique filename
	filename := fmt.Sprintf("%s/%s%s", folder, uuid.New().String(), ext)

	// Upload to S3
	_, err = s.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:        aws.String(s.bucketName),
		Key:           aws.String(filename),
		Body:          bytes.NewReader(imageData),
		ContentType:   aws.String(contentType),
		CacheControl:  aws.String("max-age=31536000"),
		ContentLength: aws.Int64(int64(len(imageData))),
	})
	if err != nil {
		return "", fmt.Errorf("failed to upload to S3: %w", err)
	}

	return fmt.Sprintf("%s/%s", s.baseURL, filename), nil
}

// Helper functions

func isValidImageType(filename string) bool {
	ext := strings.ToLower(filepath.Ext(filename))
	validExts := []string{".jpg", ".jpeg", ".png", ".gif", ".webp"}
	for _, valid := range validExts {
		if ext == valid {
			return true
		}
	}
	return false
}

func getContentType(filename string) string {
	ext := strings.ToLower(filepath.Ext(filename))
	contentTypes := map[string]string{
		".jpg":  "image/jpeg",
		".jpeg": "image/jpeg",
		".png":  "image/png",
		".gif":  "image/gif",
		".webp": "image/webp",
		".pdf":  "application/pdf",
		".doc":  "application/msword",
		".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		".xls":  "application/vnd.ms-excel",
		".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		".zip":  "application/zip",
		".mp4":  "video/mp4",
		".avi":  "video/x-msvideo",
		".mov":  "video/quicktime",
		".mp3":  "audio/mpeg",
		".wav":  "audio/wav",
		".txt":  "text/plain",
		".json": "application/json",
		".xml":  "application/xml",
		".csv":  "text/csv",
	}

	if contentType, ok := contentTypes[ext]; ok {
		return contentType
	}
	return "application/octet-stream"
}

func getExtensionFromMimeType(mimeType string) string {
	mimeToExt := map[string]string{
		"image/jpeg": ".jpg",
		"image/png":  ".png",
		"image/gif":  ".gif",
		"image/webp": ".webp",
	}

	if ext, ok := mimeToExt[mimeType]; ok {
		return ext
	}
	return ".jpg" // default
}

// UploadOptions represents options for file upload
type UploadOptions struct {
	Folder       string
	MaxSize      int64    // in bytes
	AllowedTypes []string // file extensions
	Private      bool     // whether file should be private
}

// UploadFileFromPath uploads a file from a local path to S3
func (s *S3Service) UploadFileFromPath(ctx context.Context, filePath, s3Key string) (string, error) {
	// Open the file
	file, err := os.Open(filePath)
	if err != nil {
		return "", fmt.Errorf("failed to open file: %w", err)
	}
	defer file.Close()

	// Get file info
	fileInfo, err := file.Stat()
	if err != nil {
		return "", fmt.Errorf("failed to get file info: %w", err)
	}

	// Read file content
	fileBytes, err := io.ReadAll(file)
	if err != nil {
		return "", fmt.Errorf("failed to read file: %w", err)
	}

	// Detect content type
	contentType := getContentType(filePath)

	// Upload to S3
	_, err = s.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:        aws.String(s.bucketName),
		Key:           aws.String(s3Key),
		Body:          bytes.NewReader(fileBytes),
		ContentType:   aws.String(contentType),
		CacheControl:  aws.String("max-age=31536000"), // 1 year cache
		ContentLength: aws.Int64(fileInfo.Size()),
	})
	if err != nil {
		return "", fmt.Errorf("failed to upload to S3: %w", err)
	}

	// Return the full URL
	return fmt.Sprintf("%s/%s", s.baseURL, s3Key), nil
}

// UploadVideoBase64 uploads a video from base64 data to S3 and converts to HLS
func (s *S3Service) UploadVideoBase64(ctx context.Context, base64Data string, filename string) (string, error) {
	// Remove data URL prefix if present
	if idx := strings.Index(base64Data, ","); idx != -1 {
		base64Data = base64Data[idx+1:]
	}

	// Decode base64
	videoData, err := base64.StdEncoding.DecodeString(base64Data)
	if err != nil {
		return "", fmt.Errorf("failed to decode base64: %w", err)
	}

	// Get file extension from filename
	ext := strings.ToLower(filepath.Ext(filename))

	// Generate unique ID for this video
	videoID := uuid.New().String()

	// Save video to temporary file for processing
	tempDir := os.TempDir()
	tempVideoPath := filepath.Join(tempDir, fmt.Sprintf("%s%s", videoID, ext))

	err = os.WriteFile(tempVideoPath, videoData, 0644)
	if err != nil {
		return "", fmt.Errorf("failed to save temporary file: %w", err)
	}
	defer os.Remove(tempVideoPath) // Clean up temp file

	// Process video to HLS format with multiple resolutions
	fmt.Printf("Starting HLS conversion for video: %s\n", videoID)

	// Set S3 configuration for HLS service
	SetS3Config(s.bucketName, s.region, "", "", s.baseURL)

	// Process video with HLS conversion
	err = ProcessVideoWithDRMProgress(tempVideoPath, videoID, func(step string, progress int, message string) {
		fmt.Printf("[HLS Conversion] %s: %d%% - %s\n", step, progress, message)
	})

	if err != nil {
		return "", fmt.Errorf("failed to process video to HLS: %w", err)
	}

	// Return the master playlist URL
	var masterPlaylistURL string
	if s.baseURL != "" && s.baseURL != "https://d1234567890.cloudfront.net" {
		// S3 is configured, use S3 URL
		masterPlaylistURL = fmt.Sprintf("%s/videos/%s/master.m3u8", s.baseURL, videoID)
	} else {
		// S3 not configured, use local server URL
		masterPlaylistURL = fmt.Sprintf("http://127.0.0.1:8845/output/%s/master.m3u8", videoID)
	}
	fmt.Printf("Video processing completed. Master playlist URL: %s\n", masterPlaylistURL)

	return masterPlaylistURL, nil
}
