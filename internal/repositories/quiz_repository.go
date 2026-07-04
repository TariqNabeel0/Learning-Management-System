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

type QuizRepository struct {
	collection *mongo.Collection
}

func NewQuizRepository(db *mongo.Database) *QuizRepository {
	return &QuizRepository{
		collection: db.Collection("quizzes"),
	}
}

func (r *QuizRepository) Create(ctx context.Context, quiz *models.Quiz) error {
	now := time.Now()
	quiz.CreatedAt = now
	quiz.UpdatedAt = now
	if quiz.Status == "" {
		quiz.Status = "draft"
	}

	result, err := r.collection.InsertOne(ctx, quiz)
	if err != nil {
		return fmt.Errorf("failed to create quiz: %w", err)
	}
	quiz.ObjectID = result.InsertedID.(primitive.ObjectID)
	quiz.ID = quiz.ObjectID.Hex()
	return nil
}

func (r *QuizRepository) GetByID(ctx context.Context, id string) (*models.Quiz, error) {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid quiz ID: %w", err)
	}
	var quiz models.Quiz
	if err := r.collection.FindOne(ctx, bson.M{"_id": oid}).Decode(&quiz); err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, errors.New("quiz not found")
		}
		return nil, fmt.Errorf("failed to get quiz: %w", err)
	}
	if quiz.ID == "" && !quiz.ObjectID.IsZero() {
		quiz.ID = quiz.ObjectID.Hex()
	}
	return &quiz, nil
}

func (r *QuizRepository) Update(ctx context.Context, id string, update bson.M) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid quiz ID: %w", err)
	}
	update["updated_at"] = time.Now()
	res, err := r.collection.UpdateOne(ctx, bson.M{"_id": oid}, bson.M{"$set": update})
	if err != nil {
		return fmt.Errorf("failed to update quiz: %w", err)
	}
	if res.MatchedCount == 0 {
		return errors.New("quiz not found")
	}
	return nil
}

func (r *QuizRepository) Delete(ctx context.Context, id string) error {
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid quiz ID: %w", err)
	}
	res, err := r.collection.DeleteOne(ctx, bson.M{"_id": oid})
	if err != nil {
		return fmt.Errorf("failed to delete quiz: %w", err)
	}
	if res.DeletedCount == 0 {
		return errors.New("quiz not found")
	}
	return nil
}

func (r *QuizRepository) List(ctx context.Context, filter models.QuizFilter) ([]models.Quiz, int64, error) {
	mongoFilter := bson.M{}
	if filter.CourseID != "" {
		mongoFilter["course_id"] = filter.CourseID
	}
	if filter.Status != "" && filter.Status != "all" {
		mongoFilter["status"] = filter.Status
	}
	if filter.Search != "" {
		mongoFilter["$or"] = []bson.M{
			{"title": bson.M{"$regex": filter.Search, "$options": "i"}},
			{"questions.content.question": bson.M{"$regex": filter.Search, "$options": "i"}},
		}
	}

	total, err := r.collection.CountDocuments(ctx, mongoFilter)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count quizzes: %w", err)
	}

	opts := options.Find()
	opts.SetLimit(int64(filter.GetLimit()))
	opts.SetSkip(int64(filter.GetOffset()))
	opts.SetSort(bson.D{{Key: "created_at", Value: -1}})

	cursor, err := r.collection.Find(ctx, mongoFilter, opts)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to list quizzes: %w", err)
	}
	defer cursor.Close(ctx)

	var quizzes []models.Quiz
	if err := cursor.All(ctx, &quizzes); err != nil {
		return nil, 0, fmt.Errorf("failed to decode quizzes: %w", err)
	}
	for i := range quizzes {
		if quizzes[i].ID == "" && !quizzes[i].ObjectID.IsZero() {
			quizzes[i].ID = quizzes[i].ObjectID.Hex()
		}
	}
	return quizzes, total, nil
}
