package database

import (
	"context"
	"fmt"
	"os"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

var db *mongo.Database

// ConnectDB establishes connection to MongoDB
func ConnectDB() (*mongo.Database, error) {
	// Get MongoDB URI from environment variable
	uri := os.Getenv("MONGODB_URI")
	if uri == "" {
		uri = "mongodb://localhost:27017" // Default URI
	}

	// Get database name from environment variable
	dbName := os.Getenv("MONGODB_DATABASE")
	if dbName == "" {
		dbName = "lms_db" // Default database name
	}

	// Set client options
	clientOptions := options.Client().ApplyURI(uri)
	clientOptions.SetMaxPoolSize(50)
	clientOptions.SetMinPoolSize(10)

	// Create context with timeout
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Connect to MongoDB
	client, err := mongo.Connect(ctx, clientOptions)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to MongoDB: %v", err)
	}

	// Ping the database to verify connection
	if err := client.Ping(ctx, nil); err != nil {
		return nil, fmt.Errorf("failed to ping MongoDB: %v", err)
	}

	fmt.Println("Successfully connected to MongoDB!")

	// Store database instance
	db = client.Database(dbName)
	
	return db, nil
}

// GetDB returns the database instance
func GetDB() *mongo.Database {
	return db
}

// CreateIndexes creates necessary indexes for collections
func CreateIndexes(database *mongo.Database) error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	// Create indexes for languages collection
	languageCollection := database.Collection("languages")
	languageIndexes := []mongo.IndexModel{
		{
			Keys:    map[string]interface{}{"code": 1},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys: map[string]interface{}{"name": 1},
		},
		{
			Keys: map[string]interface{}{"status": 1},
		},
	}

	_, err := languageCollection.Indexes().CreateMany(ctx, languageIndexes)
	if err != nil {
		return fmt.Errorf("failed to create language indexes: %v", err)
	}

	// Create indexes for categories collection
	categoryCollection := database.Collection("categories")
	categoryIndexes := []mongo.IndexModel{
		{
			Keys:    map[string]interface{}{"slug": 1},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys: map[string]interface{}{"name": 1},
		},
		{
			Keys: map[string]interface{}{"status": 1},
		},
		{
			Keys: map[string]interface{}{"order": 1},
		},
		{
			Keys: map[string]interface{}{"trending": 1},
		},
	}

	_, err = categoryCollection.Indexes().CreateMany(ctx, categoryIndexes)
	if err != nil {
		return fmt.Errorf("failed to create category indexes: %v", err)
	}

	// Create indexes for courses collection
	courseCollection := database.Collection("courses")
	courseIndexes := []mongo.IndexModel{
		{
			Keys:    map[string]interface{}{"slug": 1},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys: map[string]interface{}{"title": 1},
		},
		{
			Keys: map[string]interface{}{"status": 1},
		},
		{
			Keys: map[string]interface{}{"category": 1},
		},
		{
			Keys: map[string]interface{}{"featured": 1},
		},
		{
			Keys: map[string]interface{}{"created_at": -1},
		},
		{
			Keys: map[string]interface{}{"updated_at": -1},
		},
		{
			Keys: map[string]interface{}{"title": "text", "description": "text"},
		},
	}

	_, err = courseCollection.Indexes().CreateMany(ctx, courseIndexes)
	if err != nil {
		return fmt.Errorf("failed to create course indexes: %v", err)
	}

	fmt.Println("Database indexes created successfully")
	return nil
}