package services

import (
	"context"
	"fmt"
	
	"lms/internal/models"
	"lms/internal/repositories"
)

// LanguageService handles business logic for languages
type LanguageService struct {
	repo *repositories.LanguageRepository
}

// NewLanguageService creates a new language service instance
func NewLanguageService(repo *repositories.LanguageRepository) *LanguageService {
	return &LanguageService{repo: repo}
}

// GetAll retrieves all languages with pagination
func (s *LanguageService) GetAll(filter models.LanguageFilter) ([]models.Language, int64, error) {
	ctx := context.Background()
	return s.repo.GetAll(ctx, filter)
}

// GetByID retrieves a language by ID
func (s *LanguageService) GetByID(id string) (*models.Language, error) {
	ctx := context.Background()
	return s.repo.GetByID(ctx, id)
}

// Create creates a new language
func (s *LanguageService) Create(language *models.Language) error {
	ctx := context.Background()
	
	// Check if language with same code already exists
	existing, err := s.repo.GetByCode(ctx, language.Code)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("language with code '%s' already exists", language.Code)
	}

	return s.repo.Create(ctx, language)
}

// Update updates an existing language
func (s *LanguageService) Update(id string, language *models.Language) error {
	ctx := context.Background()
	
	// Check if language exists
	existing, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	// If code is being changed, check for duplicates
	if language.Code != existing.Code {
		duplicate, err := s.repo.GetByCode(ctx, language.Code)
		if err != nil {
			return err
		}
		if duplicate != nil {
			return fmt.Errorf("language with code '%s' already exists", language.Code)
		}
	}

	return s.repo.Update(ctx, id, language)
}

// Delete deletes a language
func (s *LanguageService) Delete(id string) error {
	ctx := context.Background()
	
	// Check if language exists
	_, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	// TODO: Check if language has associated courses

	return s.repo.Delete(ctx, id)
}