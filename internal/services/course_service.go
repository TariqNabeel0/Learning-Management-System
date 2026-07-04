package services

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/bson"

	"lms/internal/models"
	"lms/internal/repositories"
)

// CourseService handles business logic for courses
type CourseService struct {
	repo *repositories.CourseRepository
}

// NewCourseService creates a new course service
func NewCourseService(repo *repositories.CourseRepository) *CourseService {
	return &CourseService{
		repo: repo,
	}
}

// Create creates a new course
func (s *CourseService) Create(course *models.Course) error {
	ctx := context.Background()
	fmt.Printf("CourseService.Create called with: %+v\n", course)
	
	// Basic validation
	if course.Title == "" || course.Category.IsZero() || course.Instructor == "" {
		return fmt.Errorf("validation error: title, category, and instructor are required")
	}
	
	// Create course
	if err := s.repo.Create(ctx, course); err != nil {
		fmt.Printf("Repository create error: %v\n", err)
		return err
	}
	
	// Prepare for JSON response
	course.PrepareForJSON()
	
	fmt.Printf("Course created in service with ObjectID: %v\n", course.ObjectID)
	return nil
}

// GetByID retrieves a course by ID
func (s *CourseService) GetByID(id string) (*models.Course, error) {
	ctx := context.Background()
	course, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	
	course.PrepareForJSON()
	return course, nil
}

// Update updates a course
func (s *CourseService) Update(id string, updateData map[string]interface{}) error {
	ctx := context.Background()
	return s.repo.Update(ctx, id, bson.M(updateData))
}

// Delete deletes a course
func (s *CourseService) Delete(id string) error {
	ctx := context.Background()
	return s.repo.Delete(ctx, id)
}

// GetPaginated retrieves courses with pagination
func (s *CourseService) GetPaginated(filter models.CourseFilter) ([]*models.Course, int64, error) {
	ctx := context.Background()
	// Set default values
	if filter.Page < 1 {
		filter.Page = 1
	}
	if filter.PageSize < 1 || filter.PageSize > 100 {
		filter.PageSize = 20
	}
	
	// Get courses
	courses, total, err := s.repo.GetPaginated(ctx, &filter)
	if err != nil {
		return nil, 0, err
	}
	
	// Prepare courses for JSON
	for _, course := range courses {
		course.PrepareForJSON()
	}
	
	// Calculate total pages
	return courses, total, nil
}

// GetCourseBySlug retrieves a course by slug
func (s *CourseService) GetCourseBySlug(ctx context.Context, slug string) (*models.Course, error) {
	course, err := s.repo.GetBySlug(ctx, slug)
	if err != nil {
		return nil, err
	}
	
	course.PrepareForJSON()
	return course, nil
}

// GetFeaturedCourses retrieves featured courses
func (s *CourseService) GetFeaturedCourses(limit int) ([]*models.Course, error) {
	ctx := context.Background()
	courses, err := s.repo.GetFeaturedCourses(ctx, limit)
	if err != nil {
		return nil, err
	}
	
	// Prepare courses for JSON
	for _, course := range courses {
		course.PrepareForJSON()
	}
	
	return courses, nil
}

// UpdateCourseStats updates course statistics
func (s *CourseService) UpdateCourseStats(ctx context.Context, id string, students int, rating float64, reviews int) error {
	stats := bson.M{
		"students": students,
		"rating":   rating,
		"reviews":  reviews,
	}
	
	return s.repo.UpdateStats(ctx, id, stats)
}