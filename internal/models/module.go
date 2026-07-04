package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Module represents a module in a course
type Module struct {
	ID          primitive.ObjectID   `json:"id" bson:"_id,omitempty"`
	CourseID    string               `json:"courseId" bson:"course_id"`
	Title       string               `json:"title" bson:"title"`
	Description string               `json:"description" bson:"description"`
	Order       int                  `json:"order" bson:"order"`
	Episodes    []primitive.ObjectID `json:"episodes" bson:"episodes"` // Store episode IDs only
	CreatedAt   time.Time            `json:"createdAt" bson:"created_at"`
	UpdatedAt   time.Time            `json:"updatedAt" bson:"updated_at"`
}

// ModuleCreateRequest represents the request to create a module
type ModuleCreateRequest struct {
	CourseID    string `json:"courseId" binding:"required"`
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	Order       int    `json:"order"`
}

// ModuleUpdateRequest represents the request to update a module
type ModuleUpdateRequest struct {
	Title       string `json:"title,omitempty"`
	Description string `json:"description,omitempty"`
	Order       int    `json:"order,omitempty"`
}

// ModuleFilter represents filter criteria for modules
type ModuleFilter struct {
	CourseID string `json:"courseId,omitempty"`
	Search   string `json:"search,omitempty"`
	OrderBy  string `json:"order_by,omitempty"`
	Order    string `json:"order,omitempty"`
}