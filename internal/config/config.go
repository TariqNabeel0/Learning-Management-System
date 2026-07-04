package config

import (
	"os"
)

// Config holds application configuration
type Config struct {
	Database DatabaseConfig
	S3       S3Config
}

// DatabaseConfig holds database configuration
type DatabaseConfig struct {
	URI      string
	Database string
}

// S3Config holds S3 configuration
type S3Config struct {
	BucketName      string
	Region          string
	AccessKeyID     string
	SecretAccessKey string
	BaseURL         string
}

// LoadConfig loads configuration from environment variables
func LoadConfig() *Config {
	// Try to load .env file
	err := LoadEnvFile(".env")
	if err != nil {
		println("Error loading .env file:", err.Error())
	}
	
	// Debug: Print loaded values (commented out for production)
	// println("Loaded AWS_ACCESS_KEY_ID:", os.Getenv("AWS_ACCESS_KEY_ID"))
	// println("Loaded S3_BUCKET_NAME:", os.Getenv("S3_BUCKET_NAME"))
	
	config := &Config{
		Database: DatabaseConfig{
			URI:      getEnv("MONGODB_URI", "mongodb://localhost:27017"),
			Database: getEnv("DATABASE_NAME", "lms_development"),
		},
		S3: S3Config{
			BucketName:      getEnv("S3_BUCKET_NAME", "lms-uploads"),
			Region:          getEnv("S3_REGION", "us-east-1"),
			AccessKeyID:     getEnv("AWS_ACCESS_KEY_ID", ""),
			SecretAccessKey: getEnv("AWS_SECRET_ACCESS_KEY", ""),
			BaseURL:         getEnv("S3_BASE_URL", ""), // Optional: CloudFront URL
		},
	}
	
	// println("Config S3 AccessKeyID:", config.S3.AccessKeyID)
	// println("Config S3 BucketName:", config.S3.BucketName)
	
	return config
}

// getEnv gets an environment variable with a fallback value
func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}