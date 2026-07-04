package models

import (
	"strings"
	"time"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Course represents a course in MongoDB
type Course struct {
	ID              *string            `json:"id,omitempty" bson:"-"`
	ObjectID        primitive.ObjectID `json:"-" bson:"_id,omitempty"`
	Title           string             `json:"title" bson:"title" validate:"required,min=5,max=100"`
	Slug            string             `json:"slug" bson:"slug" validate:"required"`
	Description     string             `json:"description" bson:"description" validate:"required,min=20,max=1000"`
	ThumbnailURL    string             `json:"thumbnailUrl" bson:"thumbnail_url"`
	Category        primitive.ObjectID             `json:"-" bson:"category" validate:"required"`
	CategoryName    string             `json:"category,omitempty" bson:"-"`
	CategoryColor   string             `json:"categoryColor,omitempty" bson:"-"`
	Instructor      string             `json:"instructor" bson:"instructor" validate:"required,min=2"`
	InstructorAvatar string            `json:"instructorAvatar,omitempty" bson:"instructor_avatar"`
	Price           float64            `json:"price" bson:"price" validate:"required,min=0"`
	OriginalPrice   float64            `json:"originalPrice" bson:"original_price"`
	Duration        string             `json:"duration" bson:"duration" validate:"required"`
	Lessons         int                `json:"lessons" bson:"lessons" validate:"required,min=1"`
	Students        int                `json:"students" bson:"students"`
	Rating          float64            `json:"rating" bson:"rating"`
	Reviews         int                `json:"reviews" bson:"reviews"`
	Level           string             `json:"level" bson:"level" validate:"required,oneof=Beginner Intermediate Advanced"`
	Languages       []string           `json:"languages" bson:"languages" validate:"required,min=1"`
	Status          string             `json:"status" bson:"status" validate:"required,oneof=published draft archived"`
	Featured        bool               `json:"featured" bson:"featured"`
	CompletionRate  float64            `json:"completionRate" bson:"completion_rate"`
	Tags            []string           `json:"tags" bson:"tags"`
	CourseType      string             `json:"courseType" bson:"course_type" validate:"required,oneof=live recorded"`
	CreatedAt       time.Time          `json:"-" bson:"created_at"`
	UpdatedAt       time.Time          `json:"-" bson:"updated_at"`
	// JSON string representations for frontend
	CreatedAtStr    string             `json:"created_at,omitempty" bson:"-"`
	UpdatedAtStr    string             `json:"updated_at,omitempty" bson:"-"`
	UpdatedAtDisplay string            `json:"updatedAt,omitempty" bson:"-"`
}

// CourseFilter represents filter options for querying courses
type CourseFilter struct {
	Status    string   `json:"status"`
	Search    string   `json:"search"`
	Category  string   `json:"category"`
	Level     string   `json:"level"`
	Languages []string `json:"languages"`
	Featured  *bool    `json:"featured,omitempty"`
	OrderBy   string   `json:"order_by"`
	Order     string   `json:"order"`
	Page      int      `json:"page"`
	PageSize  int      `json:"page_size"`
}

// SetDefaults sets default values for Course
func (c *Course) SetDefaults() {
	if c.Status == "" {
		c.Status = "draft"
	}
	if c.Level == "" {
		c.Level = "Beginner"
	}
	if c.CourseType == "" {
		c.CourseType = "recorded"
	}
	if c.InstructorAvatar == "" {
		c.InstructorAvatar = "👨‍🏫"
	}
	if c.CreatedAt.IsZero() {
		c.CreatedAt = time.Now()
	}
	c.UpdatedAt = time.Now()
	
	// Initialize empty slices if nil
	if c.Languages == nil {
		c.Languages = []string{}
	}
	if c.Tags == nil {
		c.Tags = []string{}
	}
	
	// Generate slug from title if not provided
	if c.Slug == "" && c.Title != "" {
		c.Slug = generateCourseSlug(c.Title)
	}
}

// PrepareForJSON converts ObjectID to string ID for JSON serialization
func (c *Course) PrepareForJSON() {
	if !c.ObjectID.IsZero() {
		idStr := c.ObjectID.Hex()
		c.ID = &idStr
	}
	// Convert times to strings for frontend
	c.CreatedAtStr = c.CreatedAt.Format(time.RFC3339)
	c.UpdatedAtStr = c.UpdatedAt.Format(time.RFC3339)
	// Format updated date for display (e.g., "2024-01-15")
	c.UpdatedAtDisplay = c.UpdatedAt.Format("2006-01-02")
}

// SetObjectIDFromString sets ObjectID from string ID
func (c *Course) SetObjectIDFromString(id string) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	c.ObjectID = oid
	return nil
}

// GetLimit returns the limit for pagination
func (f *CourseFilter) GetLimit() int {
	if f.PageSize < 1 || f.PageSize > 100 {
		return 20
	}
	return f.PageSize
}

// GetSkip returns the skip value for pagination
func (f *CourseFilter) GetSkip() int {
	if f.Page < 1 {
		f.Page = 1
	}
	return (f.Page - 1) * f.GetLimit()
}

// GetSortOrder returns MongoDB sort order (1 for asc, -1 for desc)
func (f *CourseFilter) GetSortOrder() int {
	if f.Order == "desc" {
		return -1
	}
	return 1
}

// GetOrderBy returns the field to order by
func (f *CourseFilter) GetOrderBy() string {
	switch f.OrderBy {
	case "title", "created_at", "updated_at", "price", "students", "rating":
		return f.OrderBy
	default:
		return "created_at" // Default to creation date
	}
}

// generateCourseSlug creates a URL-friendly slug from the title
func generateCourseSlug(title string) string {
	// Simple slug generation - in production, use a proper slug library
	slug := strings.ToLower(title)
	slug = strings.ReplaceAll(slug, " ", "-")
	slug = strings.ReplaceAll(slug, "&", "and")
	slug = strings.ReplaceAll(slug, ".", "")
	slug = strings.ReplaceAll(slug, ",", "")
	slug = strings.ReplaceAll(slug, "'", "")
	slug = strings.ReplaceAll(slug, "\"", "")
	slug = strings.ReplaceAll(slug, "?", "")
	slug = strings.ReplaceAll(slug, "!", "")
	slug = strings.ReplaceAll(slug, ":", "")
	slug = strings.ReplaceAll(slug, ";", "")
	slug = strings.ReplaceAll(slug, "/", "-")
	slug = strings.ReplaceAll(slug, "\\", "-")
	// Add timestamp to ensure uniqueness
	slug = slug + "-" + time.Now().Format("20060102")
	return slug
}

// CourseCreateRequest represents the request for creating a new course
type CourseCreateRequest struct {
	Title           string   `json:"title" validate:"required,min=5,max=100"`
	Description     string   `json:"description" validate:"required,min=20,max=1000"`
	ThumbnailURL    string   `json:"thumbnailUrl"`
	Category        string   `json:"category" validate:"required"`
	Instructor      string   `json:"instructor" validate:"required,min=2"`
	Price           float64  `json:"price" validate:"required,min=0"`
	OriginalPrice   float64  `json:"originalPrice"`
	Duration        string   `json:"duration" validate:"required"`
	Lessons         int      `json:"lessons" validate:"required,min=1"`
	Level           string   `json:"level" validate:"required,oneof=Beginner Intermediate Advanced"`
	Languages       []string `json:"languages" validate:"required,min=1"`
	Status          string   `json:"status" validate:"required,oneof=published draft archived"`
	Featured        bool     `json:"featured"`
	Tags            []string `json:"tags"`
	CourseType      string   `json:"courseType" validate:"required,oneof=live recorded"`
}

// CourseUpdateRequest represents the request for updating a course
type CourseUpdateRequest struct {
	Title           string   `json:"title,omitempty" validate:"omitempty,min=5,max=100"`
	Description     string   `json:"description,omitempty" validate:"omitempty,min=20,max=1000"`
	ThumbnailURL    string   `json:"thumbnailUrl,omitempty"`
	Category        string   `json:"category,omitempty"`
	Instructor      string   `json:"instructor,omitempty" validate:"omitempty,min=2"`
	Price           *float64 `json:"price,omitempty" validate:"omitempty,min=0"`
	OriginalPrice   *float64 `json:"originalPrice,omitempty"`
	Duration        string   `json:"duration,omitempty"`
	Lessons         *int     `json:"lessons,omitempty" validate:"omitempty,min=1"`
	Level           string   `json:"level,omitempty" validate:"omitempty,oneof=Beginner Intermediate Advanced"`
	Languages       []string `json:"languages,omitempty" validate:"omitempty,min=1"`
	Status          string   `json:"status,omitempty" validate:"omitempty,oneof=published draft archived"`
	Featured        *bool    `json:"featured,omitempty"`
	Tags            []string `json:"tags,omitempty"`
	CourseType      string   `json:"courseType,omitempty" validate:"omitempty,oneof=live recorded"`
}