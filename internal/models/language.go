package models

import (
	"time"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Language represents a language entity in MongoDB
type Language struct {
	ID          *string   `json:"id,omitempty" bson:"-"`
	ObjectID    primitive.ObjectID `json:"-" bson:"_id,omitempty"`
	Name        string             `json:"name" bson:"name"`
	Code        string             `json:"code" bson:"code"`
	NativeName  string             `json:"native_name" bson:"native_name"`
	Flag        string             `json:"flag" bson:"flag"`
	Status      string             `json:"status" bson:"status"`
	Progress    int                `json:"progress" bson:"progress"`
	Courses     int                `json:"courses" bson:"-"`
	Students    int                `json:"students" bson:"-"`
	CreatedAt   time.Time          `json:"-" bson:"created_at"`
	UpdatedAt   time.Time          `json:"-" bson:"updated_at"`
	// JSON string representations for frontend
	CreatedAtStr string            `json:"created_at,omitempty" bson:"-"`
	UpdatedAtStr string            `json:"updated_at,omitempty" bson:"-"`
}

// LanguageFilter represents filter options for querying languages
type LanguageFilter struct {
	Status   string `json:"status"`
	Search   string `json:"search"`
	OrderBy  string `json:"order_by"`
	Order    string `json:"order"`
	Page     int    `json:"page"`
	PageSize int    `json:"page_size"`
}

// SetDefaults sets default values for Language
func (l *Language) SetDefaults() {
	if l.Status == "" {
		l.Status = "active"
	}
	if l.Progress < 0 {
		l.Progress = 0
	}
	if l.Progress > 100 {
		l.Progress = 100
	}
	if l.CreatedAt.IsZero() {
		l.CreatedAt = time.Now()
	}
	l.UpdatedAt = time.Now()
}

// GetLimit returns the limit for pagination
func (f *LanguageFilter) GetLimit() int {
	if f.PageSize < 1 || f.PageSize > 100 {
		return 20
	}
	return f.PageSize
}

// GetSkip returns the skip value for pagination
func (f *LanguageFilter) GetSkip() int {
	if f.Page < 1 {
		f.Page = 1
	}
	return (f.Page - 1) * f.GetLimit()
}

// GetSortOrder returns MongoDB sort order (1 for asc, -1 for desc)
func (f *LanguageFilter) GetSortOrder() int {
	if f.Order == "desc" {
		return -1
	}
	return 1
}

// GetOrderBy returns the field to order by
func (f *LanguageFilter) GetOrderBy() string {
	switch f.OrderBy {
	case "name", "code", "created_at", "updated_at":
		return f.OrderBy
	default:
		return "name"
	}
}

// PrepareForJSON converts ObjectID to string ID for JSON serialization
func (l *Language) PrepareForJSON() {
	if !l.ObjectID.IsZero() {
		idStr := l.ObjectID.Hex()
		l.ID = &idStr
	}
	// Convert times to strings for frontend
	l.CreatedAtStr = l.CreatedAt.Format(time.RFC3339)
	l.UpdatedAtStr = l.UpdatedAt.Format(time.RFC3339)
}

// SetObjectIDFromString sets ObjectID from string ID
func (l *Language) SetObjectIDFromString(id string) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	l.ObjectID = oid
	return nil
}