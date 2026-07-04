package repositories

import (
	"context"
	"fmt"
	"time"

	"lms/internal/models"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// CategoryRepository handles category data operations
type CategoryRepository struct {
	collection *mongo.Collection
	db         *mongo.Database
}

// NewCategoryRepository creates a new category repository instance
func NewCategoryRepository(db *mongo.Database) *CategoryRepository {
	return &CategoryRepository{
		db:         db,
		collection: db.Collection("categories"),
	}
}

// GetAll retrieves all categories with filtering, pagination and sorting
func (r *CategoryRepository) GetAll(ctx context.Context, filter models.CategoryFilter) ([]models.Category, int64, error) {
	var categories []models.Category

	// Build filter query
	query := bson.M{}
	
	// Apply status filter
	if filter.Status != "" && filter.Status != "all" {
		query["status"] = filter.Status
	}

	// Apply search filter
	if filter.Search != "" {
		query["$or"] = []bson.M{
			{"name": bson.M{"$regex": filter.Search, "$options": "i"}},
			{"description": bson.M{"$regex": filter.Search, "$options": "i"}},
		}
	}

	// Apply trending filter
	if filter.Trending != nil {
		query["trending"] = *filter.Trending
	}

	// Count total documents
	total, err := r.collection.CountDocuments(ctx, query)
	if err != nil {
		return nil, 0, err
	}

	// Build options for pagination and sorting
	opts := options.Find()
	opts.SetSkip(int64(filter.GetSkip()))
	opts.SetLimit(int64(filter.GetLimit()))
	opts.SetSort(bson.D{{Key: filter.GetOrderBy(), Value: filter.GetSortOrder()}})

	// Execute query
	cursor, err := r.collection.Find(ctx, query, opts)
	if err != nil {
		return nil, 0, err
	}
	defer cursor.Close(ctx)

	// Decode results
	if err = cursor.All(ctx, &categories); err != nil {
		return nil, 0, err
	}

	// Load stats for each category and prepare for JSON
	for i := range categories {
		courseCount, studentCount, _ := r.GetStats(ctx, categories[i].ObjectID.Hex())
		categories[i].Courses = courseCount
		categories[i].Students = studentCount
		categories[i].PrepareForJSON()
	}

	return categories, total, nil
}

// GetByID retrieves a category by ID
func (r *CategoryRepository) GetByID(ctx context.Context, id string) (*models.Category, error) {
	var category models.Category

	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid ID format: %v", err)
	}

	err = r.collection.FindOne(ctx, bson.M{"_id": objectID}).Decode(&category)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, fmt.Errorf("category not found")
		}
		return nil, err
	}

	// Load stats
	courseCount, studentCount, _ := r.GetStats(ctx, category.ObjectID.Hex())
	category.Courses = courseCount
	category.Students = studentCount
	category.PrepareForJSON()

	return &category, nil
}

// Create creates a new category
func (r *CategoryRepository) Create(ctx context.Context, category *models.Category) error {
	category.ObjectID = primitive.NewObjectID()
	category.SetDefaults()
	
	// Get the highest order number
	var lastCategory models.Category
	opts := options.FindOne().SetSort(bson.D{{Key: "order", Value: -1}})
	err := r.collection.FindOne(ctx, bson.M{}, opts).Decode(&lastCategory)
	if err != nil && err != mongo.ErrNoDocuments {
		return err
	}
	
	// Set order to be last
	if err == mongo.ErrNoDocuments {
		category.Order = 1
	} else {
		category.Order = lastCategory.Order + 1
	}
	
	_, err = r.collection.InsertOne(ctx, category)
	if err != nil {
		return err
	}

	category.PrepareForJSON()
	return nil
}

// Update updates an existing category
func (r *CategoryRepository) Update(ctx context.Context, id string, category *models.Category) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid ID format: %v", err)
	}

	category.UpdatedAt = time.Now()

	// Build update document
	update := bson.M{
		"$set": bson.M{
			"name":        category.Name,
			"slug":        category.Slug,
			"description": category.Description,
			"icon":        category.Icon,
			"color":       category.Color,
			"status":      category.Status,
			"trending":    category.Trending,
			"updated_at":  category.UpdatedAt,
		},
	}

	// Only update order if provided
	if category.Order > 0 {
		update["$set"].(bson.M)["order"] = category.Order
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	if err != nil {
		return err
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("category not found")
	}

	return nil
}

// Delete deletes a category
func (r *CategoryRepository) Delete(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid ID format: %v", err)
	}

	// Check if category has courses
	courseCount, _, _ := r.GetStats(ctx, id)
	if courseCount > 0 {
		return fmt.Errorf("cannot delete category with active courses")
	}

	result, err := r.collection.DeleteOne(ctx, bson.M{"_id": objectID})
	if err != nil {
		return err
	}

	if result.DeletedCount == 0 {
		return fmt.Errorf("category not found")
	}

	return nil
}

// GetStats retrieves course and student count for a category
func (r *CategoryRepository) GetStats(ctx context.Context, categoryID string) (courseCount, studentCount int, err error) {
	// TODO: Implement actual aggregation from courses collection
	// For now, return placeholder values
	courseCount = 0
	studentCount = 0
	
	// Example aggregation (when courses collection is ready):
	// pipeline := []bson.M{
	//     {"$match": bson.M{"category_id": categoryID, "status": "published"}},
	//     {"$group": bson.M{
	//         "_id": nil,
	//         "courses": bson.M{"$sum": 1},
	//         "students": bson.M{"$sum": "$enrolled_count"},
	//     }},
	// }
	
	return courseCount, studentCount, nil
}

// GetBySlug retrieves a category by slug
func (r *CategoryRepository) GetBySlug(ctx context.Context, slug string) (*models.Category, error) {
	var category models.Category

	err := r.collection.FindOne(ctx, bson.M{"slug": slug}).Decode(&category)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, nil // Return nil without error if not found
		}
		return nil, err
	}

	category.PrepareForJSON()
	return &category, nil
}

// UpdateOrder updates the order of categories
func (r *CategoryRepository) UpdateOrder(ctx context.Context, updates []struct {
	ID    string `json:"id"`
	Order int    `json:"order"`
}) error {
	for _, update := range updates {
		objectID, err := primitive.ObjectIDFromHex(update.ID)
		if err != nil {
			continue
		}

		_, err = r.collection.UpdateOne(
			ctx,
			bson.M{"_id": objectID},
			bson.M{"$set": bson.M{"order": update.Order, "updated_at": time.Now()}},
		)
		if err != nil {
			return err
		}
	}

	return nil
}