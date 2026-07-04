# S3 CORS Configuration for Video Playback

## Problem
When playing videos from S3 in the Wails application, you may encounter CORS errors because the Wails app uses the `wails://` protocol, which is not supported by S3 CORS configuration.

## Solutions

### Solution 0: Configure S3 CORS (Required)
Since the Wails app uses the `wails://` protocol which cannot be specified in S3 CORS configuration, you must use a wildcard origin.

### Solution 1: Use AllowedOrigins with Wildcard (Recommended for Development)

Add the following CORS configuration to your S3 bucket:

```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "HEAD"],
        "AllowedOrigins": ["*"],
        "ExposeHeaders": ["ETag", "Content-Length", "Content-Type"],
        "MaxAgeSeconds": 3000
    }
]
```

**Note**: Using `"*"` for AllowedOrigins is suitable for development but should be restricted in production.

### Solution 2: Make S3 Objects Public (Alternative)

If CORS configuration doesn't work with the wails:// protocol, you can make your video objects publicly readable:

1. Update your S3 bucket policy to allow public read access for video files:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/videos/*"
        }
    ]
}
```

2. Ensure "Block all public access" is turned OFF for your bucket

### Step 2: How to Apply CORS Configuration

#### Using AWS Console:
1. Go to AWS S3 Console
2. Select your bucket
3. Go to "Permissions" tab
4. Scroll down to "Cross-origin resource sharing (CORS)"
5. Click "Edit"
6. Paste the above JSON configuration
7. Click "Save changes"

#### Using AWS CLI:
```bash
# Save the CORS configuration to a file
cat > cors-config.json << EOF
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "HEAD"],
        "AllowedOrigins": [
            "wails://wails.localhost",
            "http://localhost:*",
            "https://localhost:*"
        ],
        "ExposeHeaders": ["ETag"],
        "MaxAgeSeconds": 3000
    }
]
EOF

# Apply to your bucket
aws s3api put-bucket-cors --bucket YOUR-BUCKET-NAME --cors-configuration file://cors-config.json
```

### Step 3: CloudFront Configuration (if using CloudFront)

If you're using CloudFront in front of your S3 bucket:

1. Go to your CloudFront distribution
2. Under "Behaviors", edit the default behavior
3. Under "Cache key and origin requests":
   - For "Origin request policy", create a custom policy or use "CORS-S3Origin"
   - Make sure to forward the `Origin` header
4. Under "Response headers policy", either:
   - Use "CORS-With-Preflight" managed policy, or
   - Create a custom policy that includes CORS headers

### Alternative Solution: Local Development

For local development without S3 configuration access, you can:

1. Use local blob URLs (already implemented as fallback)
2. Run a local proxy server
3. Use the Wails dev server which may handle CORS differently

## Verification

After applying the CORS configuration:

1. Wait a few minutes for changes to propagate
2. Clear your browser/app cache
3. Try playing a video again
4. Check the browser console for any remaining CORS errors

## Security Notes

- The CORS configuration above is suitable for development
- For production, replace the wildcard origins with your specific domains
- Consider restricting `AllowedHeaders` to only what's needed
- Review and adjust `MaxAgeSeconds` based on your caching needs