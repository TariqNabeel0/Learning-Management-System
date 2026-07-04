package repositories

import (
	"context"
	"errors"
	"fmt"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"lms/internal/models"
)

// CourseRepository handles course database operations
type CourseRepository struct {
	collection *mongo.Collection
	categoryCollection *mongo.Collection
}

// NewCourseRepository creates a new course repository
func NewCourseRepository(db *mongo.Database) *CourseRepository {
	return &CourseRepository{
		collection: db.Collection("courses"),
		categoryCollection: db.Collection("categories"),
	}
}

// Create creates a new course
func (r *CourseRepository) Create(ctx context.Context, course *models.Course) error {
	fmt.Printf("CourseRepository.Create called\n")
	course.SetDefaults()
	fmt.Printf("Course after SetDefaults: %+v\n", course)
	
	result, err := r.collection.InsertOne(ctx, course)
	if err != nil {
		fmt.Printf("MongoDB InsertOne error: %v\n", err)
		return fmt.Errorf("failed to create course: %w", err)
	}
	
	course.ObjectID = result.InsertedID.(primitive.ObjectID)
	fmt.Printf("Course created with ObjectID: %v\n", course.ObjectID)
	return nil
}

// GetByID retrieves a course by ID
func (r *CourseRepository) GetByID(ctx context.Context, id string) (*models.Course, error) {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid course ID: %w", err)
	}
	
	var course models.Course
	err = r.collection.FindOne(ctx, bson.M{"_id": oid}).Decode(&course)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, errors.New("course not found")
		}
		return nil, fmt.Errorf("failed to get course: %w", err)
	}
	
	// Get category details
	if !course.Category.IsZero() {
		var category models.Category
		err = r.categoryCollection.FindOne(ctx, bson.M{"_id": course.Category}).Decode(&category)
		if err == nil {
			course.CategoryName = category.Name
			course.CategoryColor = category.Color
		}
	}
	
	// Prepare for JSON to ensure ID is set
	course.PrepareForJSON()
	
	return &course, nil
}

// Update updates a course
func (r *CourseRepository) Update(ctx context.Context, id string, updateData bson.M) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid course ID: %w", err)
	}
	
	// Add updated_at timestamp
	updateData["updated_at"] = time.Now()
	
	result, err := r.collection.UpdateOne(
		ctx,
		bson.M{"_id": oid},
		bson.M{"$set": updateData},
	)
	
	if err != nil {
		return fmt.Errorf("failed to update course: %w", err)
	}
	
	if result.MatchedCount == 0 {
		return errors.New("course not found")
	}
	
	return nil
}

// Delete deletes a course
func (r *CourseRepository) Delete(ctx context.Context, id string) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid course ID: %w", err)
	}
	
	result, err := r.collection.DeleteOne(ctx, bson.M{"_id": oid})
	if err != nil {
		return fmt.Errorf("failed to delete course: %w", err)
	}
	
	if result.DeletedCount == 0 {
		return errors.New("course not found")
	}
	
	return nil
}

// GetPaginated retrieves courses with pagination and filtering
func (r *CourseRepository) GetPaginated(ctx context.Context, filter *models.CourseFilter) ([]*models.Course, int64, error) {
	// Build filter
	mongoFilter := bson.M{}
	
	// Status filter
	if filter.Status != "" && filter.Status != "all" {
		mongoFilter["status"] = filter.Status
	}
	
	// Search filter
	if filter.Search != "" {
		mongoFilter["$or"] = []bson.M{
			{"title": bson.M{"$regex": filter.Search, "$options": "i"}},
			{"description": bson.M{"$regex": filter.Search, "$options": "i"}},
			{"instructor": bson.M{"$regex": filter.Search, "$options": "i"}},
		}
	}
	
	// Category filter
	if filter.Category != "" {
		categoryID, err := primitive.ObjectIDFromHex(filter.Category)
		if err == nil {
			mongoFilter["category"] = categoryID
		}
	}
	
	// Level filter
	if filter.Level != "" {
		mongoFilter["level"] = filter.Level
	}
	
	// Languages filter
	if len(filter.Languages) > 0 {
		mongoFilter["languages"] = bson.M{"$in": filter.Languages}
	}
	
	// Featured filter
	if filter.Featured != nil {
		mongoFilter["featured"] = *filter.Featured
	}
	
	// Count total documents
	total, err := r.collection.CountDocuments(ctx, mongoFilter)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count courses: %w", err)
	}
	
	// Find options
	findOptions := options.Find()
	findOptions.SetLimit(int64(filter.GetLimit()))
	findOptions.SetSkip(int64(filter.GetSkip()))
	
	// Sorting
	sortField := filter.GetOrderBy()
	sortOrder := filter.GetSortOrder()
	findOptions.SetSort(bson.D{{Key: sortField, Value: sortOrder}})
	
	// Execute query
	cursor, err := r.collection.Find(ctx, mongoFilter, findOptions)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to find courses: %w", err)
	}
	defer cursor.Close(ctx)
	
	var courses []*models.Course
	if err = cursor.All(ctx, &courses); err != nil {
		return nil, 0, fmt.Errorf("failed to decode courses: %w", err)
	}
	
	// Get category details for all courses
	type categoryInfo struct {
		Name  string
		Color string
	}
	categories := make(map[primitive.ObjectID]categoryInfo)
	for _, course := range courses {
		if !course.Category.IsZero() && categories[course.Category].Name == "" {
			var category models.Category
			err = r.categoryCollection.FindOne(ctx, bson.M{"_id": course.Category}).Decode(&category)
			if err == nil {
				categories[course.Category] = categoryInfo{
					Name:  category.Name,
					Color: category.Color,
				}
			}
		}
	}
	
	// Apply category details
	for _, course := range courses {
		if info, ok := categories[course.Category]; ok {
			course.CategoryName = info.Name
			course.CategoryColor = info.Color
		}
		// Prepare for JSON to ensure ID is set
		course.PrepareForJSON()
	}
	
	return courses, total, nil
}

// UpdateStats updates course statistics (students, rating, reviews)
func (r *CourseRepository) UpdateStats(ctx context.Context, id string, stats bson.M) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid course ID: %w", err)
	}
	
	_, err = r.collection.UpdateOne(
		ctx,
		bson.M{"_id": oid},
		bson.M{"$set": stats},
	)
	
	if err != nil {
		return fmt.Errorf("failed to update course stats: %w", err)
	}
	
	return nil
}

// GetBySlug retrieves a course by slug
func (r *CourseRepository) GetBySlug(ctx context.Context, slug string) (*models.Course, error) {
	var course models.Course
	err := r.collection.FindOne(ctx, bson.M{"slug": slug}).Decode(&course)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, errors.New("course not found")
		}
		return nil, fmt.Errorf("failed to get course: %w", err)
	}
	
	// Get category details
	if !course.Category.IsZero() {
		var category models.Category
		err = r.categoryCollection.FindOne(ctx, bson.M{"_id": course.Category}).Decode(&category)
		if err == nil {
			course.CategoryName = category.Name
			course.CategoryColor = category.Color
		}
	}
	
	// Prepare for JSON to ensure ID is set
	course.PrepareForJSON()
	
	return &course, nil
}

// GetFeaturedCourses retrieves featured courses
func (r *CourseRepository) GetFeaturedCourses(ctx context.Context, limit int) ([]*models.Course, error) {
	findOptions := options.Find()
	findOptions.SetLimit(int64(limit))
	findOptions.SetSort(bson.D{{Key: "created_at", Value: -1}})
	
	cursor, err := r.collection.Find(ctx, bson.M{
		"featured": true,
		"status": "published",
	}, findOptions)
	if err != nil {
		return nil, fmt.Errorf("failed to find featured courses: %w", err)
	}
	defer cursor.Close(ctx)
	
	var courses []*models.Course
	if err = cursor.All(ctx, &courses); err != nil {
		return nil, fmt.Errorf("failed to decode featured courses: %w", err)
	}
	
	return courses, nil
}