# S3 Setup for HLS Video Storage

This LMS now automatically uploads processed HLS videos to Amazon S3 and cleans up local files after successful upload.

## Features

- ✅ Automatic S3 upload after HLS conversion
- ✅ Local file cleanup after successful upload
- ✅ Progress tracking for S3 uploads
- ✅ Proper content types for HLS files (.m3u8, .ts, .key)
- ✅ Public read access for video streaming
- ✅ Environment-based configuration

## Setup Instructions

### 1. Create S3 Bucket

1. Go to AWS S3 Console
2. Create a new bucket (e.g., `my-lms-videos`)
3. **Important**: Turn OFF "Block all public access" in bucket settings
4. Add this bucket policy to allow public read access:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::my-lms-videos/*"
        }
    ]
}
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update:

```bash
# AWS S3 Configuration
S3_BUCKET_NAME=my-lms-videos
S3_REGION=us-east-1
S3_BASE_URL=https://my-lms-videos.s3.amazonaws.com

# AWS Credentials
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
```

### 3. Set Up CloudFront (Recommended)

For better performance and CDN distribution:

1. Create CloudFront distribution
2. Set origin to your S3 bucket
3. Update `S3_BASE_URL` to your CloudFront URL:
   ```
   S3_BASE_URL=https://d1234567890.cloudfront.net
   ```

### 4. AWS Credentials

You can provide credentials via:

- Environment variables (`.env` file)
- AWS CLI configuration (`aws configure`)
- IAM roles (if running on EC2)
- AWS credentials file

## File Structure in S3

Files are uploaded with this structure:
```
videos/
  └── {unique-folder-id}/
      ├── master.m3u8          # Master playlist
      ├── enc.key              # DRM encryption key
      ├── enc.keyinfo          # Key info file
      ├── 144/
      │   ├── index.m3u8
      │   └── index0.ts
      ├── 240/
      │   ├── index.m3u8
      │   └── index0.ts
      ├── ... (other resolutions)
      ├── audio/
      │   └── eng.aac
      └── subs/
          └── eng.srt
```

## Processing Flow

1. **Video Upload** → Local processing
2. **HLS Conversion** → Multiple resolutions + DRM
3. **S3 Upload** → All files uploaded with progress tracking  
4. **Cleanup** → Local files deleted
5. **Complete** → S3 URLs returned for playback

## Progress Stages

The UI now shows these stages:
- 🔧 Setup (5%)
- 🔐 DRM (15%) 
- 🎵 Audio (35%)
- 📝 Subtitles (50%)
- 🎬 HLS (95%)
- ☁️ S3 Upload (99%)
- 🧹 Cleanup (99%)
- ✅ Complete (100%)

## Troubleshooting

### S3 Upload Fails
- Check AWS credentials
- Verify bucket permissions
- Ensure bucket exists and is accessible

### Files Not Accessible
- Check bucket policy allows public read
- Verify S3_BASE_URL is correct
- Test direct S3 URL access

### CloudFront Issues
- Allow time for distribution deployment
- Check origin settings point to S3 bucket
- Verify caching policies for .m3u8 files

## Security Notes

- Use IAM users with minimal S3 permissions
- Consider using temporary credentials
- Set up CloudFront for HTTPS delivery
- Monitor S3 access logs
- Use S3 lifecycle policies for cost optimization