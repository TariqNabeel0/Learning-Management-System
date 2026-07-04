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

// LanguageRepository handles language data operations
type LanguageRepository struct {
	collection *mongo.Collection
	db         *mongo.Database
}

// NewLanguageRepository creates a new language repository instance
func NewLanguageRepository(db *mongo.Database) *LanguageRepository {
	return &LanguageRepository{
		db:         db,
		collection: db.Collection("languages"),
	}
}

// GetAll retrieves all languages with filtering, pagination and sorting
func (r *LanguageRepository) GetAll(ctx context.Context, filter models.LanguageFilter) ([]models.Language, int64, error) {
	var languages []models.Language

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
			{"code": bson.M{"$regex": filter.Search, "$options": "i"}},
			{"native_name": bson.M{"$regex": filter.Search, "$options": "i"}},
		}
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
	if err = cursor.All(ctx, &languages); err != nil {
		return nil, 0, err
	}

	// Load stats for each language and prepare for JSON
	for i := range languages {
		courseCount, studentCount, _ := r.GetStats(ctx, languages[i].ObjectID.Hex())
		languages[i].Courses = courseCount
		languages[i].Students = studentCount
		languages[i].PrepareForJSON()
	}

	return languages, total, nil
}

// GetByID retrieves a language by ID
func (r *LanguageRepository) GetByID(ctx context.Context, id string) (*models.Language, error) {
	var language models.Language

	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid ID format: %v", err)
	}

	err = r.collection.FindOne(ctx, bson.M{"_id": objectID}).Decode(&language)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, fmt.Errorf("language not found")
		}
		return nil, err
	}

	// Load stats
	courseCount, studentCount, _ := r.GetStats(ctx, language.ObjectID.Hex())
	language.Courses = courseCount
	language.Students = studentCount
	language.PrepareForJSON()

	return &language, nil
}

// Create creates a new language
func (r *LanguageRepository) Create(ctx context.Context, language *models.Language) error {
	language.ObjectID = primitive.NewObjectID()
	language.SetDefaults()
	
	_, err := r.collection.InsertOne(ctx, language)
	if err != nil {
		return err
	}

	language.PrepareForJSON()
	return nil
}

// Update updates an existing language
func (r *LanguageRepository) Update(ctx context.Context, id string, language *models.Language) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid ID format: %v", err)
	}

	language.UpdatedAt = time.Now()

	// Build update document
	update := bson.M{
		"$set": bson.M{
			"name":        language.Name,
			"code":        language.Code,
			"native_name": language.NativeName,
			"flag":        language.Flag,
			"status":      language.Status,
			"progress":    language.Progress,
			"updated_at":  language.UpdatedAt,
		},
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	if err != nil {
		return err
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("language not found")
	}

	return nil
}

// Delete deletes a language
func (r *LanguageRepository) Delete(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid ID format: %v", err)
	}

	result, err := r.collection.DeleteOne(ctx, bson.M{"_id": objectID})
	if err != nil {
		return err
	}

	if result.DeletedCount == 0 {
		return fmt.Errorf("language not found")
	}

	return nil
}

// GetStats retrieves course and student count for a language
func (r *LanguageRepository) GetStats(ctx context.Context, id string) (courseCount, studentCount int, err error) {
	// For now, return placeholder values
	// In a real implementation, this would aggregate from courses collection
	courseCount = 10
	studentCount = 500
	return courseCount, studentCount, nil
}

// GetByCode retrieves a language by code
func (r *LanguageRepository) GetByCode(ctx context.Context, code string) (*models.Language, error) {
	var language models.Language

	err := r.collection.FindOne(ctx, bson.M{"code": code}).Decode(&language)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, nil // Return nil without error if not found
		}
		return nil, err
	}

	language.PrepareForJSON()
	return &language, nil
}