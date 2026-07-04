package models

import (
	"time"
)

// ModuleWithEpisodes represents a module with its episodes populated
type ModuleWithEpisodes struct {
	ID          string    `json:"id"`
	CourseID    string    `json:"courseId"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Order       int       `json:"order"`
	Episodes    []Episode `json:"episodes"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}