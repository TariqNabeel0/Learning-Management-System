package services

import (
	"context"
	"fmt"
	"strings"
	
	"lms/internal/models"
	"lms/internal/repositories"
)

// CategoryService handles business logic for categories
type CategoryService struct {
	repo *repositories.CategoryRepository
}

// NewCategoryService creates a new category service instance
func NewCategoryService(repo *repositories.CategoryRepository) *CategoryService {
	return &CategoryService{repo: repo}
}

// GetAll retrieves all categories with pagination
func (s *CategoryService) GetAll(filter models.CategoryFilter) ([]models.Category, int64, error) {
	ctx := context.Background()
	return s.repo.GetAll(ctx, filter)
}

// GetByID retrieves a category by ID
func (s *CategoryService) GetByID(id string) (*models.Category, error) {
	ctx := context.Background()
	return s.repo.GetByID(ctx, id)
}

// Create creates a new category
func (s *CategoryService) Create(category *models.Category) error {
	ctx := context.Background()
	
	// Validate required fields
	if strings.TrimSpace(category.Name) == "" {
		return fmt.Errorf("category name is required")
	}
	if strings.TrimSpace(category.Icon) == "" {
		return fmt.Errorf("category icon is required")
	}
	if strings.TrimSpace(category.Color) == "" {
		return fmt.Errorf("category color is required")
	}
	
	// Generate slug if not provided
	if category.Slug == "" {
		category.Slug = s.generateUniqueSlug(ctx, category.Name)
	}
	
	// Check if slug already exists
	existing, err := s.repo.GetBySlug(ctx, category.Slug)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("category with slug '%s' already exists", category.Slug)
	}
	

	return s.repo.Create(ctx, category)
}

// Update updates an existing category
func (s *CategoryService) Update(id string, category *models.Category) error {
	ctx := context.Background()
	
	// Check if category exists
	existing, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	// Validate required fields
	if strings.TrimSpace(category.Name) == "" {
		return fmt.Errorf("category name is required")
	}
	if strings.TrimSpace(category.Icon) == "" {
		return fmt.Errorf("category icon is required")
	}
	if strings.TrimSpace(category.Color) == "" {
		return fmt.Errorf("category color is required")
	}

	// If name is being changed, generate new slug
	if category.Name != existing.Name {
		category.Slug = s.generateUniqueSlug(ctx, category.Name)
		
		// Check if new slug conflicts with another category
		duplicate, err := s.repo.GetBySlug(ctx, category.Slug)
		if err != nil {
			return err
		}
		if duplicate != nil && *duplicate.ID != id {
			return fmt.Errorf("category with slug '%s' already exists", category.Slug)
		}
	} else {
		// Keep existing slug if name hasn't changed
		category.Slug = existing.Slug
	}

	return s.repo.Update(ctx, id, category)
}

// Delete deletes a category
func (s *CategoryService) Delete(id string) error {
	ctx := context.Background()
	
	// Check if category exists
	_, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	// Delete will check if category has courses
	return s.repo.Delete(ctx, id)
}

// UpdateOrder updates the display order of categories
func (s *CategoryService) UpdateOrder(updates []struct {
	ID    string `json:"id"`
	Order int    `json:"order"`
}) error {
	ctx := context.Background()
	return s.repo.UpdateOrder(ctx, updates)
}

// generateUniqueSlug generates a unique slug from the name
func (s *CategoryService) generateUniqueSlug(ctx context.Context, name string) string {
	baseSlug := strings.ToLower(name)
	baseSlug = strings.ReplaceAll(baseSlug, " ", "-")
	baseSlug = strings.ReplaceAll(baseSlug, "&", "and")
	// Remove special characters (basic implementation)
	// In production, use a proper slug library
	
	slug := baseSlug
	counter := 1
	
	// Check if slug exists and append number if needed
	for {
		existing, _ := s.repo.GetBySlug(ctx, slug)
		if existing == nil {
			break
		}
		counter++
		slug = fmt.Sprintf("%s-%d", baseSlug, counter)
	}
	
	return slug
}