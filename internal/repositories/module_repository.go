package repositories

import (
	"context"
	"fmt"
	"time"

	"lms/internal/database"
	"lms/internal/models"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type ModuleRepository struct {
	collection *mongo.Collection
}

func NewModuleRepository() *ModuleRepository {
	db := database.GetDB()
	collection := db.Collection("modules")

	// Create indexes
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Index on course_id
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"course_id": 1},
	})

	// Compound index on course_id and order
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"course_id": 1, "order": 1},
	})

	// Text index for search
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"title": "text", "description": "text"},
	})

	return &ModuleRepository{
		collection: collection,
	}
}

// Create creates a new module
func (r *ModuleRepository) Create(ctx context.Context, module *models.Module) error {
	module.ID = primitive.NewObjectID()
	module.CreatedAt = time.Now()
	module.UpdatedAt = time.Now()
	module.Episodes = []primitive.ObjectID{} // Initialize empty episodes array

	result, err := r.collection.InsertOne(ctx, module)
	if err != nil {
		return fmt.Errorf("failed to create module: %w", err)
	}

	module.ID = result.InsertedID.(primitive.ObjectID)
	return nil
}

// GetByID retrieves a module by ID
func (r *ModuleRepository) GetByID(ctx context.Context, id string) (*models.Module, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid module ID: %w", err)
	}

	var module models.Module
	err = r.collection.FindOne(ctx, bson.M{"_id": objectID}).Decode(&module)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, fmt.Errorf("module not found")
		}
		return nil, fmt.Errorf("failed to get module: %w", err)
	}

	return &module, nil
}

// GetByCourse retrieves all modules for a course
func (r *ModuleRepository) GetByCourse(ctx context.Context, courseID string) ([]models.Module, error) {
	filter := bson.M{"course_id": courseID}
	opts := options.Find().SetSort(bson.M{"order": 1}) // Sort by order

	cursor, err := r.collection.Find(ctx, filter, opts)
	if err != nil {
		return nil, fmt.Errorf("failed to get modules: %w", err)
	}
	defer cursor.Close(ctx)

	var modules []models.Module
	if err = cursor.All(ctx, &modules); err != nil {
		return nil, fmt.Errorf("failed to decode modules: %w", err)
	}

	return modules, nil
}

// List retrieves modules based on filter criteria
func (r *ModuleRepository) List(ctx context.Context, filter models.ModuleFilter) ([]models.Module, error) {
	query := bson.M{}

	if filter.CourseID != "" {
		query["course_id"] = filter.CourseID
	}

	if filter.Search != "" {
		query["$text"] = bson.M{"$search": filter.Search}
	}

	// Set up sorting
	sortField := "order"
	sortOrder := 1 // ascending
	if filter.OrderBy != "" {
		sortField = filter.OrderBy
	}
	if filter.Order == "desc" {
		sortOrder = -1
	}

	opts := options.Find().SetSort(bson.M{sortField: sortOrder})

	cursor, err := r.collection.Find(ctx, query, opts)
	if err != nil {
		return nil, fmt.Errorf("failed to list modules: %w", err)
	}
	defer cursor.Close(ctx)

	var modules []models.Module
	if err = cursor.All(ctx, &modules); err != nil {
		return nil, fmt.Errorf("failed to decode modules: %w", err)
	}

	return modules, nil
}

// Update updates a module
func (r *ModuleRepository) Update(ctx context.Context, id string, update models.ModuleUpdateRequest) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid module ID: %w", err)
	}

	updateDoc := bson.M{
		"$set": bson.M{
			"updated_at": time.Now(),
		},
	}

	if update.Title != "" {
		updateDoc["$set"].(bson.M)["title"] = update.Title
	}
	if update.Description != "" {
		updateDoc["$set"].(bson.M)["description"] = update.Description
	}
	if update.Order != 0 {
		updateDoc["$set"].(bson.M)["order"] = update.Order
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, updateDoc)
	if err != nil {
		return fmt.Errorf("failed to update module: %w", err)
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("module not found")
	}

	return nil
}

// Delete deletes a module
func (r *ModuleRepository) Delete(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid module ID: %w", err)
	}

	result, err := r.collection.DeleteOne(ctx, bson.M{"_id": objectID})
	if err != nil {
		return fmt.Errorf("failed to delete module: %w", err)
	}

	if result.DeletedCount == 0 {
		return fmt.Errorf("module not found")
	}

	return nil
}

// AddEpisode adds an episode ID to a module's episodes array
func (r *ModuleRepository) AddEpisode(ctx context.Context, moduleID string, episodeID primitive.ObjectID) error {
	objectID, err := primitive.ObjectIDFromHex(moduleID)
	if err != nil {
		return fmt.Errorf("invalid module ID: %w", err)
	}

	update := bson.M{
		"$push": bson.M{"episodes": episodeID},
		"$set":  bson.M{"updated_at": time.Now()},
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	if err != nil {
		return fmt.Errorf("failed to add episode to module: %w", err)
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("module not found")
	}

	return nil
}

// RemoveEpisode removes an episode ID from a module's episodes array
func (r *ModuleRepository) RemoveEpisode(ctx context.Context, moduleID string, episodeID primitive.ObjectID) error {
	objectID, err := primitive.ObjectIDFromHex(moduleID)
	if err != nil {
		return fmt.Errorf("invalid module ID: %w", err)
	}

	update := bson.M{
		"$pull": bson.M{"episodes": episodeID},
		"$set":  bson.M{"updated_at": time.Now()},
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	if err != nil {
		return fmt.Errorf("failed to remove episode from module: %w", err)
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("module not found")
	}

	return nil
}