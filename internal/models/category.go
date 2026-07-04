package models

import (
	"strings"
	"time"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Category represents a course category in MongoDB
type Category struct {
	ID          *string   `json:"id,omitempty" bson:"-"`
	ObjectID    primitive.ObjectID `json:"-" bson:"_id,omitempty"`
	Name        string    `json:"name" bson:"name" validate:"required,min=2,max=100"`
	Slug        string    `json:"slug" bson:"slug" validate:"required"`
	Description string    `json:"description" bson:"description"`
	Icon        string    `json:"icon" bson:"icon" validate:"required"`
	Color       string    `json:"color" bson:"color" validate:"required,hexcolor"`
	Status      string    `json:"status" bson:"status" validate:"required,oneof=active inactive"`
	Courses     int       `json:"courses" bson:"-"`
	Students    int       `json:"students" bson:"-"`
	Trending    bool      `json:"trending" bson:"trending"`
	Order       int       `json:"order" bson:"order"`
	CreatedAt   time.Time `json:"-" bson:"created_at"`
	UpdatedAt   time.Time `json:"-" bson:"updated_at"`
	// JSON string representations for frontend
	CreatedAtStr string `json:"created_at,omitempty" bson:"-"`
	UpdatedAtStr string `json:"updated_at,omitempty" bson:"-"`
}

// CategoryFilter represents filter options for querying categories
type CategoryFilter struct {
	Status   string `json:"status"`
	Search   string `json:"search"`
	Trending *bool  `json:"trending,omitempty"`
	OrderBy  string `json:"order_by"`
	Order    string `json:"order"`
	Page     int    `json:"page"`
	PageSize int    `json:"page_size"`
}

// SetDefaults sets default values for Category
func (c *Category) SetDefaults() {
	if c.Status == "" {
		c.Status = "active"
	}
	if c.Color == "" {
		c.Color = "#667eea"
	}
	if c.CreatedAt.IsZero() {
		c.CreatedAt = time.Now()
	}
	c.UpdatedAt = time.Now()
	
	// Generate slug from name if not provided
	if c.Slug == "" && c.Name != "" {
		c.Slug = generateSlug(c.Name)
	}
}

// PrepareForJSON converts ObjectID to string ID for JSON serialization
func (c *Category) PrepareForJSON() {
	if !c.ObjectID.IsZero() {
		idStr := c.ObjectID.Hex()
		c.ID = &idStr
	}
	// Convert times to strings for frontend
	c.CreatedAtStr = c.CreatedAt.Format(time.RFC3339)
	c.UpdatedAtStr = c.UpdatedAt.Format(time.RFC3339)
}

// SetObjectIDFromString sets ObjectID from string ID
func (c *Category) SetObjectIDFromString(id string) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	c.ObjectID = oid
	return nil
}

// GetLimit returns the limit for pagination
func (f *CategoryFilter) GetLimit() int {
	if f.PageSize < 1 || f.PageSize > 100 {
		return 20
	}
	return f.PageSize
}

// GetSkip returns the skip value for pagination
func (f *CategoryFilter) GetSkip() int {
	if f.Page < 1 {
		f.Page = 1
	}
	return (f.Page - 1) * f.GetLimit()
}

// GetSortOrder returns MongoDB sort order (1 for asc, -1 for desc)
func (f *CategoryFilter) GetSortOrder() int {
	if f.Order == "desc" {
		return -1
	}
	return 1
}

// GetOrderBy returns the field to order by
func (f *CategoryFilter) GetOrderBy() string {
	switch f.OrderBy {
	case "name", "created_at", "updated_at", "order", "courses", "students":
		return f.OrderBy
	default:
		return "order" // Default to order field
	}
}

// CategoryOrderUpdate represents an order update request for a category
type CategoryOrderUpdate struct {
	ID    string `json:"id"`
	Order int    `json:"order"`
}

// generateSlug creates a URL-friendly slug from the name
func generateSlug(name string) string {
	// Simple slug generation - in production, use a proper slug library
	slug := strings.ToLower(name)
	slug = strings.ReplaceAll(slug, " ", "-")
	slug = strings.ReplaceAll(slug, "&", "and")
	// Remove special characters (basic implementation)
	return slug
}