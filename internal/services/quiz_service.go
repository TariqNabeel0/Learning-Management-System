package services

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/bson"

	"lms/internal/models"
	"lms/internal/repositories"
)

type QuizService struct {
	repo *repositories.QuizRepository
}

func NewQuizService(repo *repositories.QuizRepository) *QuizService {
	return &QuizService{repo: repo}
}

func (s *QuizService) Create(ctx context.Context, req models.QuizCreateRequest) (*models.Quiz, error) {
	if req.Title == "" || req.CourseID == "" || len(req.Languages) == 0 || len(req.Questions) == 0 {
		return nil, fmt.Errorf("missing required fields: title, courseId, languages, questions")
	}
	quiz := &models.Quiz{
		CourseID:         req.CourseID,
		Title:            req.Title,
		Languages:        req.Languages,
		DefaultLanguage:  req.DefaultLanguage,
		ShuffleQuestions: req.ShuffleQuestions,
		Questions:        req.Questions,
		Status:           "draft",
	}
	if err := s.repo.Create(ctx, quiz); err != nil {
		return nil, err
	}
	return quiz, nil
}

func (s *QuizService) GetByID(ctx context.Context, id string) (*models.Quiz, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *QuizService) Update(ctx context.Context, id string, req models.QuizUpdateRequest) error {
	update := bson.M{}
	if req.Title != "" {
		update["title"] = req.Title
	}
	if len(req.Languages) > 0 {
		update["languages"] = req.Languages
	}
	if req.DefaultLanguage != "" {
		update["default_language"] = req.DefaultLanguage
	}
	if req.ShuffleQuestions != nil {
		update["shuffle_questions"] = *req.ShuffleQuestions
	}
	if len(req.Questions) > 0 {
		update["questions"] = req.Questions
	}
	if req.Status != "" {
		update["status"] = req.Status
	}
	if len(update) == 0 {
		return nil
	}
	return s.repo.Update(ctx, id, update)
}

func (s *QuizService) Delete(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}

func (s *QuizService) List(ctx context.Context, filter models.QuizFilter) ([]models.Quiz, int64, error) {
	return s.repo.List(ctx, filter)
}
