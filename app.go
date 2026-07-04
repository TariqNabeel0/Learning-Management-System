package main
import (
	"context"
	"encoding/base64"
	"fmt"
	"io"
	"lms/internal/config"
	"lms/internal/database"
	"lms/internal/models"
	"lms/internal/repositories"
	"lms/internal/services"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// App struct
type App struct {
	ctx             context.Context
	languageService *services.LanguageService
	categoryService *services.CategoryService
	courseService   *services.CourseService
	s3Service       *services.S3Service
	moduleRepo      *repositories.ModuleRepository
	episodeRepo     *repositories.EpisodeRepository
	quizService     *services.QuizService
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

func (a *App) ShowAlert(title, message string) {
	runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:    runtime.InfoDialog,
		Title:   title,
		Message: message,
	})
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	// Load configuration
	cfg := config.LoadConfig()

	// Initialize database connection
	fmt.Println("Initializing database connection...")
	db, err := database.ConnectDB()
	if err != nil {
		fmt.Printf("Failed to connect to database: %v\n", err)
		return
	}
	fmt.Println("Database connection successful!")

	// Create indexes
	if err := database.CreateIndexes(db); err != nil {
		fmt.Printf("Failed to create indexes: %v\n", err)
	}

	// Initialize repositories and services
	languageRepo := repositories.NewLanguageRepository(db)
	a.languageService = services.NewLanguageService(languageRepo)

	categoryRepo := repositories.NewCategoryRepository(db)
	a.categoryService = services.NewCategoryService(categoryRepo)

	courseRepo := repositories.NewCourseRepository(db)
	a.courseService = services.NewCourseService(courseRepo)

	// Initialize quiz repository and service
	quizRepo := repositories.NewQuizRepository(db)
	a.quizService = services.NewQuizService(quizRepo)

	// Initialize module and episode repositories
	a.moduleRepo = repositories.NewModuleRepository()
	a.episodeRepo = repositories.NewEpisodeRepository()

	// Initialize S3 service (optional - only if credentials are provided)

	if cfg.S3.AccessKeyID != "" && cfg.S3.SecretAccessKey != "" {
		s3Config := services.S3Config{
			BucketName:      cfg.S3.BucketName,
			Region:          cfg.S3.Region,
			AccessKeyID:     cfg.S3.AccessKeyID,
			SecretAccessKey: cfg.S3.SecretAccessKey,
			BaseURL:         cfg.S3.BaseURL,
		}

		s3Service, err := services.NewS3Service(s3Config)
		if err != nil {
			fmt.Printf("Failed to initialize S3 service: %v\n", err)
		} else {
			a.s3Service = s3Service
			fmt.Println("S3 service initialized successfully!")
		}
	} else {
		fmt.Println("S3 credentials not provided, image upload will not be available")
		fmt.Printf("AccessKeyID empty: %v, SecretAccessKey empty: %v\n",
			cfg.S3.AccessKeyID == "", cfg.S3.SecretAccessKey == "")
	}

	// Start a lightweight local static server to serve files from the `videos` directory
	go func() {
		mux := http.NewServeMux()
		videosDir := http.Dir("videos")
		mux.Handle("/videos/", http.StripPrefix("/videos/", http.FileServer(videosDir)))
		addr := "127.0.0.1:8844"
		fmt.Printf("Local video server started at http://%s/videos/ serving from ./videos\n", addr)
		if err := http.ListenAndServe(addr, mux); err != nil {
			fmt.Printf("Local video server error: %v\n", err)
		}
	}()

	// Start a local server to serve HLS files from the `output` directory
	go func() {
		mux := http.NewServeMux()
		outputDir := http.Dir("output")
		mux.Handle("/output/", http.StripPrefix("/output/", http.FileServer(outputDir)))
		addr := "127.0.0.1:8845"
		fmt.Printf("Local HLS server started at http://%s/output/ serving from ./output\n", addr)
		if err := http.ListenAndServe(addr, mux); err != nil {
			fmt.Printf("Local HLS server error: %v\n", err)
		}
	}()
}

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}

// Quiz API endpoints

// CreateQuiz creates a new quiz
func (a *App) CreateQuiz(req models.QuizCreateRequest) (*models.Quiz, error) {
	if a.quizService == nil {
		return nil, fmt.Errorf("quiz service not initialized - database connection may have failed")
	}
	return a.quizService.Create(context.Background(), req)
}

// GetQuizByID retrieves a quiz by ID
func (a *App) GetQuizByID(id string) (*models.Quiz, error) {
	return a.quizService.GetByID(context.Background(), id)
}

// UpdateQuiz updates an existing quiz
func (a *App) UpdateQuiz(id string, req models.QuizUpdateRequest) error {
	return a.quizService.Update(context.Background(), id, req)
}

// DeleteQuiz deletes a quiz by ID
func (a *App) DeleteQuiz(id string) error {
	return a.quizService.Delete(context.Background(), id)
}

// ListQuizzes returns paginated quizzes
func (a *App) ListQuizzes(filter models.QuizFilter) (map[string]interface{}, error) {
	quizzes, total, err := a.quizService.List(context.Background(), filter)
	if err != nil {
		return nil, err
	}

	totalPages := int(total) / filter.GetLimit()
	if int(total)%filter.GetLimit() > 0 {
		totalPages++
	}

	return map[string]interface{}{
		"data":        quizzes,
		"total":       total,
		"page":        filter.Page,
		"page_size":   filter.GetLimit(),
		"total_pages": totalPages,
	}, nil
}

// Language Management Methods

// GetLanguages retrieves all languages with optional filtering
func (a *App) GetLanguages(filter models.LanguageFilter) (map[string]interface{}, error) {
	if a.languageService == nil {
		return nil, fmt.Errorf("language service not initialized - database connection may have failed")
	}

	languages, total, err := a.languageService.GetAll(filter)
	if err != nil {
		return nil, err
	}

	totalPages := int(total) / filter.GetLimit()
	if int(total)%filter.GetLimit() > 0 {
		totalPages++
	}

	return map[string]interface{}{
		"data":        languages,
		"total":       total,
		"page":        filter.Page,
		"page_size":   filter.GetLimit(),
		"total_pages": totalPages,
	}, nil
}

// GetLanguageByID retrieves a language by ID
func (a *App) GetLanguageByID(id string) (*models.Language, error) {
	return a.languageService.GetByID(id)
}

// CreateLanguage creates a new language
func (a *App) CreateLanguage(language models.Language) (*models.Language, error) {
	if err := a.languageService.Create(&language); err != nil {
		return nil, err
	}
	return &language, nil
}

// UpdateLanguage updates an existing language
func (a *App) UpdateLanguage(id string, language models.Language) error {
	return a.languageService.Update(id, &language)
}

// DeleteLanguage deletes a language
func (a *App) DeleteLanguage(id string) error {
	return a.languageService.Delete(id)
}

// Category Management Methods

// GetCategories retrieves all categories with optional filtering
func (a *App) GetCategories(filter models.CategoryFilter) (map[string]interface{}, error) {
	if a.categoryService == nil {
		return nil, fmt.Errorf("category service not initialized - database connection may have failed")
	}

	categories, total, err := a.categoryService.GetAll(filter)
	if err != nil {
		return nil, err
	}

	totalPages := int(total) / filter.GetLimit()
	if int(total)%filter.GetLimit() > 0 {
		totalPages++
	}

	return map[string]interface{}{
		"data":        categories,
		"total":       total,
		"page":        filter.Page,
		"page_size":   filter.GetLimit(),
		"total_pages": totalPages,
	}, nil
}

// GetCategoryByID retrieves a category by ID
func (a *App) GetCategoryByID(id string) (*models.Category, error) {
	return a.categoryService.GetByID(id)
}

// CreateCategory creates a new category
func (a *App) CreateCategory(category models.Category) (*models.Category, error) {
	if err := a.categoryService.Create(&category); err != nil {
		return nil, err
	}
	return &category, nil
}

// UpdateCategory updates an existing category
func (a *App) UpdateCategory(id string, category models.Category) error {
	return a.categoryService.Update(id, &category)
}

// DeleteCategory deletes a category
func (a *App) DeleteCategory(id string) error {
	return a.categoryService.Delete(id)
}

// UpdateCategoryOrder updates the display order of categories
func (a *App) UpdateCategoryOrder(updates []models.CategoryOrderUpdate) error {
	// Convert to the format expected by the service
	serviceUpdates := make([]struct {
		ID    string `json:"id"`
		Order int    `json:"order"`
	}, len(updates))

	for i, update := range updates {
		serviceUpdates[i] = struct {
			ID    string `json:"id"`
			Order int    `json:"order"`
		}{
			ID:    update.ID,
			Order: update.Order,
		}
	}

	return a.categoryService.UpdateOrder(serviceUpdates)
}

// Course Management Methods

// GetCourses retrieves all courses with optional filtering and pagination
func (a *App) GetCourses(filter models.CourseFilter) (map[string]interface{}, error) {
	fmt.Printf("GetCourses called with filter: %+v\n", filter)

	if a.courseService == nil {
		fmt.Println("ERROR: Course service is nil!")
		return nil, fmt.Errorf("course service not initialized - database connection may have failed")
	}

	courses, total, err := a.courseService.GetPaginated(filter)
	if err != nil {
		fmt.Printf("Error getting courses: %v\n", err)
		return nil, err
	}

	fmt.Printf("Found %d courses, total: %d\n", len(courses), total)

	totalPages := int(total) / filter.GetLimit()
	if int(total)%filter.GetLimit() > 0 {
		totalPages++
	}

	return map[string]interface{}{
		"data":        courses,
		"total":       total,
		"page":        filter.Page,
		"page_size":   filter.GetLimit(),
		"total_pages": totalPages,
	}, nil
}

// GetCourseByID retrieves a course by ID
func (a *App) GetCourseByID(id string) (*models.Course, error) {
	return a.courseService.GetByID(id)
}

// CreateCourse creates a new course
func (a *App) CreateCourse(course models.CourseCreateRequest) (*models.Course, error) {
	fmt.Printf("CreateCourse called with: %+v\n", course)

	if a.courseService == nil {
		return nil, fmt.Errorf("course service not initialized")
	}

	// Convert category string to ObjectID
	categoryID, err := primitive.ObjectIDFromHex(course.Category)
	if err != nil {
		return nil, fmt.Errorf("invalid category ID: %w", err)
	}

	newCourse := &models.Course{
		Title:         course.Title,
		Description:   course.Description,
		ThumbnailURL:  course.ThumbnailURL,
		Category:      categoryID,
		Instructor:    course.Instructor,
		Price:         course.Price,
		OriginalPrice: course.OriginalPrice,
		Duration:      course.Duration,
		Lessons:       course.Lessons,
		Level:         course.Level,
		Languages:     course.Languages,
		Status:        course.Status,
		Featured:      course.Featured,
		Tags:          course.Tags,
		CourseType:    course.CourseType,
	}

	fmt.Printf("Creating course with data: %+v\n", newCourse)

	if err := a.courseService.Create(newCourse); err != nil {
		fmt.Printf("Error creating course: %v\n", err)
		return nil, err
	}

	fmt.Printf("Course created successfully with ID: %v\n", newCourse.ID)
	return newCourse, nil
}

// UpdateCourse updates an existing course
func (a *App) UpdateCourse(id string, updateReq models.CourseUpdateRequest) error {
	// Build update data map
	updateData := make(map[string]interface{})

	if updateReq.Title != "" {
		updateData["title"] = updateReq.Title
	}
	if updateReq.Description != "" {
		updateData["description"] = updateReq.Description
	}
	if updateReq.ThumbnailURL != "" {
		updateData["thumbnail_url"] = updateReq.ThumbnailURL
	}
	if updateReq.Category != "" {
		updateData["category"] = updateReq.Category
	}
	if updateReq.Instructor != "" {
		updateData["instructor"] = updateReq.Instructor
	}
	if updateReq.Price != nil {
		updateData["price"] = *updateReq.Price
	}
	if updateReq.OriginalPrice != nil {
		updateData["original_price"] = *updateReq.OriginalPrice
	}
	if updateReq.Duration != "" {
		updateData["duration"] = updateReq.Duration
	}
	if updateReq.Lessons != nil {
		updateData["lessons"] = *updateReq.Lessons
	}
	if updateReq.Level != "" {
		updateData["level"] = updateReq.Level
	}
	if len(updateReq.Languages) > 0 {
		updateData["languages"] = updateReq.Languages
	}
	if updateReq.Status != "" {
		updateData["status"] = updateReq.Status
	}
	if updateReq.Featured != nil {
		updateData["featured"] = *updateReq.Featured
	}
	if len(updateReq.Tags) > 0 {
		updateData["tags"] = updateReq.Tags
	}
	if updateReq.CourseType != "" {
		updateData["course_type"] = updateReq.CourseType
	}

	return a.courseService.Update(id, updateData)
}

// DeleteCourse deletes a course
func (a *App) DeleteCourse(id string) error {
	return a.courseService.Delete(id)
}

// GetFeaturedCourses retrieves featured courses
func (a *App) GetFeaturedCourses(limit int) ([]*models.Course, error) {
	return a.courseService.GetFeaturedCourses(limit)
}

// UploadImage handles image upload to S3
func (a *App) UploadImage(base64Data string, folder string) (string, error) {
	if a.s3Service == nil {
		return "", fmt.Errorf("S3 service not initialized")
	}

	ctx := context.Background()
	return a.s3Service.UploadBase64Image(ctx, base64Data, folder)
}

// UploadCourseImage uploads a course thumbnail image from base64
func (a *App) UploadCourseImage(base64Data string) (string, error) {
	return a.UploadImage(base64Data, "courses/thumbnails")
}

// UploadFileFromPath handles file upload from a file path
func (a *App) UploadFileFromPath(filePath string, folder string) (string, error) {
	if a.s3Service == nil {
		return "", fmt.Errorf("S3 service not initialized")
	}

	// Read file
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

	// Create a mock FileHeader
	header := &multipart.FileHeader{
		Filename: fileInfo.Name(),
		Size:     fileInfo.Size(),
	}

	// Allowed image types
	allowedTypes := []string{".jpg", ".jpeg", ".png", ".gif", ".webp"}

	ctx := context.Background()
	return a.s3Service.UploadFile(ctx, file, header, folder, allowedTypes)
}

// UploadCourseThumbnail uploads a course thumbnail from file path
func (a *App) UploadCourseThumbnail(filePath string) (string, error) {
	return a.UploadFileFromPath(filePath, "courses/thumbnails")
}

// UploadCategoryImage uploads a category icon image
func (a *App) UploadCategoryImage(base64Data string) (string, error) {
	return a.UploadImage(base64Data, "categories/icons")
}

// DeleteImage deletes an image from S3
func (a *App) DeleteImage(imageURL string) error {
	if a.s3Service == nil {
		return fmt.Errorf("S3 service not initialized")
	}

	ctx := context.Background()
	return a.s3Service.DeleteFile(ctx, imageURL)
}

// UploadVideo uploads a video file from file path
func (a *App) UploadVideo(filePath string) (string, error) {
	if a.s3Service == nil {
		return "", fmt.Errorf("S3 service not initialized")
	}

	// Read file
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

	// Create a mock FileHeader
	header := &multipart.FileHeader{
		Filename: fileInfo.Name(),
		Size:     fileInfo.Size(),
	}

	// Allowed video types
	allowedTypes := []string{".mp4", ".webm", ".mov", ".avi", ".mkv"}

	// Validate file size (max 500MB for videos)
	maxSize := int64(500 * 1024 * 1024) // 500MB
	if header.Size > maxSize {
		return "", fmt.Errorf("video file size exceeds 500MB limit")
	}

	ctx := context.Background()
	return a.s3Service.UploadFile(ctx, file, header, "courses/videos", allowedTypes)
}

// UploadVideoBase64 uploads a video from base64 data and converts to HLS
func (a *App) UploadVideoBase64(base64Data string, filename string) (string, error) {
	if a.s3Service == nil {
		return "", fmt.Errorf("S3 service not initialized")
	}

	// Validate file extension
	ext := strings.ToLower(filepath.Ext(filename))
	allowedExts := []string{".mp4", ".webm", ".mov", ".avi", ".mkv"}
	validExt := false
	for _, allowed := range allowedExts {
		if ext == allowed {
			validExt = true
			break
		}
	}
	if !validExt {
		return "", fmt.Errorf("invalid video format. Allowed formats: %v", allowedExts)
	}

	// Decode and validate size
	// Remove data URL prefix if present
	if idx := strings.Index(base64Data, ","); idx != -1 {
		base64Data = base64Data[idx+1:]
	}

	// Quick size check - base64 is ~33% larger than original
	estimatedSize := len(base64Data) * 3 / 4
	maxSize := 500 * 1024 * 1024 // 500MB
	if estimatedSize > maxSize {
		return "", fmt.Errorf("video file size exceeds 500MB limit")
	}

	// Initialize S3 config for HLS service if needed
	cfg := config.LoadConfig()
	if cfg.S3.AccessKeyID != "" && cfg.S3.SecretAccessKey != "" {
		services.SetS3Config(
			cfg.S3.BucketName,
			cfg.S3.Region,
			cfg.S3.AccessKeyID,
			cfg.S3.SecretAccessKey,
			cfg.S3.BaseURL,
		)
	}

	ctx := context.Background()
	return a.s3Service.UploadVideoBase64(ctx, base64Data, filename)
}

// GetVideoContent fetches video content from URL and returns it as base64
func (a *App) GetVideoContent(videoURL string) (map[string]interface{}, error) {
	fmt.Printf("GetVideoContent called with URL: %s\n", videoURL)

	// Create HTTP request
	req, err := http.NewRequest("GET", videoURL, nil)
	if err != nil {
		fmt.Printf("Failed to create request: %v\n", err)
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	// Add headers to mimic browser request
	req.Header.Set("User-Agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36")

	// Make request
	fmt.Printf("Making request to: %s\n", videoURL)
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		fmt.Printf("Request failed: %v\n", err)
		return nil, fmt.Errorf("failed to fetch video: %w", err)
	}
	defer resp.Body.Close()

	fmt.Printf("Response status: %d\n", resp.StatusCode)

	// Check response status
	if resp.StatusCode != http.StatusOK {
		fmt.Printf("Non-OK status code: %d\n", resp.StatusCode)
		return nil, fmt.Errorf("failed to fetch video: status code %d", resp.StatusCode)
	}

	// Read content
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read video content: %w", err)
	}

	// Get content type
	contentType := resp.Header.Get("Content-Type")
	if contentType == "" {
		// Try to detect from URL extension
		if strings.HasSuffix(videoURL, ".m3u8") {
			contentType = "application/vnd.apple.mpegurl"
		} else if strings.HasSuffix(videoURL, ".ts") {
			contentType = "video/mp2t"
		} else if strings.HasSuffix(videoURL, ".mp4") {
			contentType = "video/mp4"
		} else {
			contentType = "application/octet-stream"
		}
	}

	// For HLS playlists, we need to process the content
	if strings.HasSuffix(videoURL, ".m3u8") {
		// Parse and modify the playlist to use absolute URLs
		modifiedContent := a.processHLSPlaylist(string(data), videoURL)
		data = []byte(modifiedContent)
	}

	// Convert to base64
	base64Data := base64.StdEncoding.EncodeToString(data)

	fmt.Printf("Content size: %d bytes, Content-Type: %s\n", len(data), contentType)
	if strings.HasSuffix(videoURL, ".m3u8") {
		previewLen := 200
		if len(data) < previewLen {
			previewLen = len(data)
		}
		fmt.Printf("M3U8 content preview: %s\n", string(data[:previewLen]))
	}

	// Return as base64 encoded data
	return map[string]interface{}{
		"data":        base64Data,
		"contentType": contentType,
		"size":        len(data),
	}, nil
}

// processHLSPlaylist modifies HLS playlist URLs to absolute URLs
func (a *App) processHLSPlaylist(content string, baseURL string) string {
	lines := strings.Split(content, "\n")
	baseURLParts := strings.Split(baseURL, "/")
	baseDir := strings.Join(baseURLParts[:len(baseURLParts)-1], "/")

	var result []string
	for _, line := range lines {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			result = append(result, line)
			continue
		}

		// Convert relative URLs to absolute
		if !strings.HasPrefix(line, "http://") && !strings.HasPrefix(line, "https://") {
			if strings.HasPrefix(line, "/") {
				// Absolute path
				urlParts := strings.Split(baseURL, "/")
				if len(urlParts) >= 3 {
					line = urlParts[0] + "//" + urlParts[2] + line
				}
			} else {
				// Relative path
				line = baseDir + "/" + line
			}
		}

		result = append(result, line)
	}

	return strings.Join(result, "\n")
}

// Module API endpoints

// GetModules retrieves modules based on filter criteria
func (a *App) GetModules(filter models.ModuleFilter) ([]models.Module, error) {
	return a.moduleRepo.List(context.Background(), filter)
}

// GetModulesByCourse retrieves all modules for a course with episodes populated
func (a *App) GetModulesByCourse(courseID string) ([]models.ModuleWithEpisodes, error) {
	modules, err := a.moduleRepo.GetByCourse(context.Background(), courseID)
	if err != nil {
		return nil, err
	}

	// Convert to ModuleWithEpisodes and fetch episodes
	result := make([]models.ModuleWithEpisodes, len(modules))
	for i, module := range modules {
		result[i] = models.ModuleWithEpisodes{
			ID:          module.ID.Hex(),
			CourseID:    module.CourseID,
			Title:       module.Title,
			Description: module.Description,
			Order:       module.Order,
			Episodes:    []models.Episode{},
			CreatedAt:   module.CreatedAt,
			UpdatedAt:   module.UpdatedAt,
		}

		// Fetch episodes for this module
		if len(module.Episodes) > 0 {
			episodes, err := a.episodeRepo.GetByIDs(context.Background(), module.Episodes)
			if err != nil {
				fmt.Printf("Error fetching episodes for module %s: %v\n", module.ID.Hex(), err)
				continue
			}
			result[i].Episodes = episodes
		}
	}

	return result, nil
}

// GetModuleByID retrieves a module by its ID
func (a *App) GetModuleByID(id string) (*models.Module, error) {
	return a.moduleRepo.GetByID(context.Background(), id)
}

// CreateModule creates a new module
func (a *App) CreateModule(req models.ModuleCreateRequest) (*models.Module, error) {
	module := &models.Module{
		CourseID:    req.CourseID,
		Title:       req.Title,
		Description: req.Description,
		Order:       req.Order,
		Episodes:    []primitive.ObjectID{},
	}

	err := a.moduleRepo.Create(context.Background(), module)
	if err != nil {
		return nil, err
	}

	return module, nil
}

// UpdateModule updates an existing module
func (a *App) UpdateModule(id string, req models.ModuleUpdateRequest) error {
	return a.moduleRepo.Update(context.Background(), id, req)
}

// DeleteModule deletes a module and all its episodes
func (a *App) DeleteModule(id string) error {
	// First delete all episodes in the module
	err := a.episodeRepo.DeleteByModule(context.Background(), id)
	if err != nil {
		return fmt.Errorf("failed to delete module episodes: %w", err)
	}

	// Then delete the module
	return a.moduleRepo.Delete(context.Background(), id)
}

// Episode API endpoints

// GetEpisodesByCourse retrieves all episodes for a course
func (a *App) GetEpisodesByCourse(courseID string) ([]models.Episode, error) {
	return a.episodeRepo.GetByCourse(context.Background(), courseID)
}

// GetEpisodesByModule retrieves all episodes for a module
func (a *App) GetEpisodesByModule(moduleID string) ([]models.Episode, error) {
	return a.episodeRepo.GetByModule(context.Background(), moduleID)
}

// GetEpisodeByID retrieves an episode by its ID
func (a *App) GetEpisodeByID(id string) (*models.Episode, error) {
	return a.episodeRepo.GetByID(context.Background(), id)
}

// CreateEpisode creates a new episode
func (a *App) CreateEpisode(req models.EpisodeCreateRequest) (*models.Episode, error) {
	episode := &models.Episode{
		CourseID:                req.CourseID,
		ModuleID:                req.ModuleID,
		Title:                   req.Title,
		Description:             req.Description,
		Duration:                req.Duration,
		Order:                   req.Order,
		IsLocked:                req.IsLocked,
		IsCompleted:             false,
		Thumbnail:               req.Thumbnail,
		VideoURL:                req.VideoURL,
		HasSequentialDependency: req.HasSequentialDependency,
	}

	err := a.episodeRepo.Create(context.Background(), episode)
	if err != nil {
		return nil, err
	}

	// Add episode to module's episode list
	err = a.moduleRepo.AddEpisode(context.Background(), req.ModuleID, episode.ObjectID)
	if err != nil {
		// Rollback: delete the episode if we can't add it to the module
		a.episodeRepo.Delete(context.Background(), episode.ID)
		return nil, fmt.Errorf("failed to add episode to module: %w", err)
	}

	return episode, nil
}

// UpdateEpisode updates an existing episode
func (a *App) UpdateEpisode(id string, req models.EpisodeUpdateRequest) error {
	return a.episodeRepo.Update(context.Background(), id, req)
}

// DeleteEpisode deletes an episode
func (a *App) DeleteEpisode(id string) error {
	// Get the episode to find its module
	episode, err := a.episodeRepo.GetByID(context.Background(), id)
	if err != nil {
		return err
	}

	// Remove episode from module's episode list
	objectID, _ := primitive.ObjectIDFromHex(id)
	err = a.moduleRepo.RemoveEpisode(context.Background(), episode.ModuleID, objectID)
	if err != nil {
		fmt.Printf("Warning: failed to remove episode from module: %v\n", err)
	}

	// Delete the episode
	return a.episodeRepo.Delete(context.Background(), id)
}

// UpdateEpisodeCompletion updates the completion status of an episode
func (a *App) UpdateEpisodeCompletion(id string, isCompleted bool) error {
	return a.episodeRepo.UpdateCompletionStatus(context.Background(), id, isCompleted)
}
