package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Episode represents a video episode in a module
type Episode struct {
	ID                      string    `json:"id" bson:"-"`
	ObjectID                primitive.ObjectID `json:"-" bson:"_id,omitempty"`
	CourseID                string    `json:"courseId" bson:"course_id"`
	ModuleID                string    `json:"moduleId" bson:"module_id"`
	Title                   string    `json:"title" bson:"title"`
	Description             string    `json:"description" bson:"description"`
	Duration                string    `json:"duration" bson:"duration"`
	Order                   int       `json:"order" bson:"order"`
	IsLocked                bool      `json:"isLocked" bson:"is_locked"`
	IsCompleted             bool      `json:"isCompleted" bson:"is_completed"`
	Thumbnail               string    `json:"thumbnail" bson:"thumbnail"`
	VideoURL                string    `json:"videoUrl,omitempty" bson:"video_url,omitempty"`
	HasSequentialDependency bool      `json:"hasSequentialDependency" bson:"has_sequential_dependency"`
	UploadedFileName        string    `json:"uploadedFileName,omitempty" bson:"uploaded_file_name,omitempty"`
	CreatedAt               time.Time `json:"createdAt" bson:"created_at"`
	UpdatedAt               time.Time `json:"updatedAt" bson:"updated_at"`
}

// EpisodeCreateRequest represents the request to create an episode
type EpisodeCreateRequest struct {
	CourseID                string `json:"courseId" binding:"required"`
	ModuleID                string `json:"moduleId" binding:"required"`
	Title                   string `json:"title" binding:"required"`
	Description             string `json:"description"`
	Duration                string `json:"duration"`
	Order                   int    `json:"order"`
	IsLocked                bool   `json:"isLocked"`
	Thumbnail               string `json:"thumbnail"`
	VideoURL                string `json:"videoUrl,omitempty"`
	HasSequentialDependency bool   `json:"hasSequentialDependency"`
}

// EpisodeUpdateRequest represents the request to update an episode
type EpisodeUpdateRequest struct {
	Title                   string `json:"title,omitempty"`
	Description             string `json:"description,omitempty"`
	Duration                string `json:"duration,omitempty"`
	Order                   int    `json:"order,omitempty"`
	IsLocked                *bool  `json:"isLocked,omitempty"`
	Thumbnail               string `json:"thumbnail,omitempty"`
	VideoURL                string `json:"videoUrl,omitempty"`
	HasSequentialDependency *bool  `json:"hasSequentialDependency,omitempty"`
}