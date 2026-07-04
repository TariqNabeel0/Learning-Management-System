package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Quiz represents an interactive quiz associated with a course
type Quiz struct {
	ID               string             `json:"id" bson:"_id,omitempty"`
	ObjectID         primitive.ObjectID `json:"-" bson:"object_id,omitempty"`
	CourseID         string             `json:"courseId" bson:"course_id"`
	Title            string             `json:"title" bson:"title"`
	Languages        []string           `json:"languages" bson:"languages"`
	DefaultLanguage  string             `json:"defaultLanguage" bson:"default_language"`
	ShuffleQuestions bool               `json:"shuffleQuiz" bson:"shuffle_questions"`
	Questions        []QuizQuestion     `json:"questions" bson:"questions"`
	Status           string             `json:"status" bson:"status"` // draft|published|archived
	CreatedAt        time.Time          `json:"createdAt" bson:"created_at"`
	UpdatedAt        time.Time          `json:"updatedAt" bson:"updated_at"`
}

// QuizQuestion represents a single question in a quiz
type QuizQuestion struct {
	ID            string                           `json:"id" bson:"id"`
	Type          string                           `json:"type" bson:"type"`
	Timestamp     string                           `json:"timestamp" bson:"timestamp"`
	Content       map[string]LocalizedQuestionData `json:"content" bson:"content"`
	CorrectAnswer interface{}                      `json:"correctAnswer,omitempty" bson:"correct_answer,omitempty"`
	Rating        *int                             `json:"rating,omitempty" bson:"rating,omitempty"`
	SelectedEmoji *string                          `json:"selectedEmoji,omitempty" bson:"selected_emoji,omitempty"`
}

// LocalizedQuestionData holds question text and options per language
type LocalizedQuestionData struct {
	Question    string   `json:"question" bson:"question"`
	Description string   `json:"description" bson:"description"`
	Options     []string `json:"options,omitempty" bson:"options,omitempty"`
	Emojis      []string `json:"emojis,omitempty" bson:"emojis,omitempty"`
}

// QuizFilter for listing quizzes
type QuizFilter struct {
	CourseID string `json:"courseId"`
	Status   string `json:"status"`
	Search   string `json:"search"`
	Page     int    `json:"page"`
	PageSize int    `json:"page_size"`
}

func (f QuizFilter) GetLimit() int {
	if f.PageSize <= 0 {
		return 10
	}
	if f.PageSize > 100 {
		return 100
	}
	return f.PageSize
}

func (f QuizFilter) GetOffset() int {
	page := f.Page
	if page <= 0 {
		page = 1
	}
	return (page - 1) * f.GetLimit()
}

// QuizCreateRequest for creating a quiz
type QuizCreateRequest struct {
	CourseID         string         `json:"courseId"`
	Title            string         `json:"title"`
	Languages        []string       `json:"languages"`
	DefaultLanguage  string         `json:"defaultLanguage"`
	ShuffleQuestions bool           `json:"shuffleQuiz"`
	Questions        []QuizQuestion `json:"questions"`
}

// QuizUpdateRequest for updating a quiz
type QuizUpdateRequest struct {
	Title            string         `json:"title"`
	Languages        []string       `json:"languages"`
	DefaultLanguage  string         `json:"defaultLanguage"`
	ShuffleQuestions *bool          `json:"shuffleQuiz"`
	Questions        []QuizQuestion `json:"questions"`
	Status           string         `json:"status"`
}
