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

type EpisodeRepository struct {
	collection *mongo.Collection
}

func NewEpisodeRepository() *EpisodeRepository {
	db := database.GetDB()
	collection := db.Collection("episodes")

	// Create indexes
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Index on course_id
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"course_id": 1},
	})

	// Index on module_id
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"module_id": 1},
	})

	// Compound index on module_id and order
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"module_id": 1, "order": 1},
	})

	// Text index for search
	collection.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.M{"title": "text", "description": "text"},
	})

	return &EpisodeRepository{
		collection: collection,
	}
}

// Create creates a new episode
func (r *EpisodeRepository) Create(ctx context.Context, episode *models.Episode) error {
	episode.ObjectID = primitive.NewObjectID()
	episode.ID = episode.ObjectID.Hex()
	episode.CreatedAt = time.Now()
	episode.UpdatedAt = time.Now()

	result, err := r.collection.InsertOne(ctx, episode)
	if err != nil {
		return fmt.Errorf("failed to create episode: %w", err)
	}

	episode.ObjectID = result.InsertedID.(primitive.ObjectID)
	episode.ID = episode.ObjectID.Hex()
	return nil
}

// GetByID retrieves an episode by ID
func (r *EpisodeRepository) GetByID(ctx context.Context, id string) (*models.Episode, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid episode ID: %w", err)
	}

	var episode models.Episode
	err = r.collection.FindOne(ctx, bson.M{"_id": objectID}).Decode(&episode)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, fmt.Errorf("episode not found")
		}
		return nil, fmt.Errorf("failed to get episode: %w", err)
	}

	episode.ID = episode.ObjectID.Hex()
	return &episode, nil
}

// GetByModule retrieves all episodes for a module
func (r *EpisodeRepository) GetByModule(ctx context.Context, moduleID string) ([]models.Episode, error) {
	filter := bson.M{"module_id": moduleID}
	opts := options.Find().SetSort(bson.M{"order": 1}) // Sort by order

	cursor, err := r.collection.Find(ctx, filter, opts)
	if err != nil {
		return nil, fmt.Errorf("failed to get episodes: %w", err)
	}
	defer cursor.Close(ctx)

	var episodes []models.Episode
	if err = cursor.All(ctx, &episodes); err != nil {
		return nil, fmt.Errorf("failed to decode episodes: %w", err)
	}

	// Populate string IDs
	for i := range episodes {
		episodes[i].ID = episodes[i].ObjectID.Hex()
	}

	return episodes, nil
}

// GetByCourse retrieves all episodes for a course
func (r *EpisodeRepository) GetByCourse(ctx context.Context, courseID string) ([]models.Episode, error) {
	filter := bson.M{"course_id": courseID}
	opts := options.Find().SetSort(bson.M{"module_id": 1, "order": 1}) // Sort by module then order

	cursor, err := r.collection.Find(ctx, filter, opts)
	if err != nil {
		return nil, fmt.Errorf("failed to get episodes: %w", err)
	}
	defer cursor.Close(ctx)

	var episodes []models.Episode
	if err = cursor.All(ctx, &episodes); err != nil {
		return nil, fmt.Errorf("failed to decode episodes: %w", err)
	}

	// Populate string IDs
	for i := range episodes {
		episodes[i].ID = episodes[i].ObjectID.Hex()
	}

	return episodes, nil
}

// GetByIDs retrieves multiple episodes by their IDs
func (r *EpisodeRepository) GetByIDs(ctx context.Context, ids []primitive.ObjectID) ([]models.Episode, error) {
	filter := bson.M{"_id": bson.M{"$in": ids}}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, fmt.Errorf("failed to get episodes: %w", err)
	}
	defer cursor.Close(ctx)

	var episodes []models.Episode
	if err = cursor.All(ctx, &episodes); err != nil {
		return nil, fmt.Errorf("failed to decode episodes: %w", err)
	}

	// Populate string IDs
	for i := range episodes {
		episodes[i].ID = episodes[i].ObjectID.Hex()
	}

	return episodes, nil
}

// Update updates an episode
func (r *EpisodeRepository) Update(ctx context.Context, id string, update models.EpisodeUpdateRequest) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid episode ID: %w", err)
	}

	updateDoc := bson.M{
		"$set": bson.M{
			"updated_at": time.Now(),
		},
	}

	// Only update fields that are provided
	if update.Title != "" {
		updateDoc["$set"].(bson.M)["title"] = update.Title
	}
	if update.Description != "" {
		updateDoc["$set"].(bson.M)["description"] = update.Description
	}
	if update.Duration != "" {
		updateDoc["$set"].(bson.M)["duration"] = update.Duration
	}
	if update.Order != 0 {
		updateDoc["$set"].(bson.M)["order"] = update.Order
	}
	if update.IsLocked != nil {
		updateDoc["$set"].(bson.M)["is_locked"] = *update.IsLocked
	}
	if update.Thumbnail != "" {
		updateDoc["$set"].(bson.M)["thumbnail"] = update.Thumbnail
	}
	if update.VideoURL != "" {
		updateDoc["$set"].(bson.M)["video_url"] = update.VideoURL
	}
	if update.HasSequentialDependency != nil {
		updateDoc["$set"].(bson.M)["has_sequential_dependency"] = *update.HasSequentialDependency
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, updateDoc)
	if err != nil {
		return fmt.Errorf("failed to update episode: %w", err)
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("episode not found")
	}

	return nil
}

// Delete deletes an episode
func (r *EpisodeRepository) Delete(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid episode ID: %w", err)
	}

	result, err := r.collection.DeleteOne(ctx, bson.M{"_id": objectID})
	if err != nil {
		return fmt.Errorf("failed to delete episode: %w", err)
	}

	if result.DeletedCount == 0 {
		return fmt.Errorf("episode not found")
	}

	return nil
}

// UpdateCompletionStatus updates the completion status of an episode
func (r *EpisodeRepository) UpdateCompletionStatus(ctx context.Context, id string, isCompleted bool) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid episode ID: %w", err)
	}

	update := bson.M{
		"$set": bson.M{
			"is_completed": isCompleted,
			"updated_at":   time.Now(),
		},
	}

	result, err := r.collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	if err != nil {
		return fmt.Errorf("failed to update completion status: %w", err)
	}

	if result.MatchedCount == 0 {
		return fmt.Errorf("episode not found")
	}

	return nil
}

// CountByModule counts episodes in a module
func (r *EpisodeRepository) CountByModule(ctx context.Context, moduleID string) (int64, error) {
	count, err := r.collection.CountDocuments(ctx, bson.M{"module_id": moduleID})
	if err != nil {
		return 0, fmt.Errorf("failed to count episodes: %w", err)
	}
	return count, nil
}

// DeleteByModule deletes all episodes in a module
func (r *EpisodeRepository) DeleteByModule(ctx context.Context, moduleID string) error {
	_, err := r.collection.DeleteMany(ctx, bson.M{"module_id": moduleID})
	if err != nil {
		return fmt.Errorf("failed to delete episodes: %w", err)
	}
	return nil
}