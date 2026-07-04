# Video Playback Solution for Wails App

## Problem Summary
The Wails application uses the `wails://` protocol which causes CORS errors when trying to play videos hosted on S3. Standard CORS configurations don't recognize the `wails://` protocol.

## Current Solution
We're using the `DirectHLSPlayer` component which attempts to play videos directly from S3. For this to work, your S3 bucket MUST have the following CORS configuration:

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

## Verification Steps

1. **Verify S3 CORS Configuration**
   - Go to AWS S3 Console
   - Select your bucket (sachin-testing-video-recoding)
   - Go to Permissions tab
   - Check Cross-origin resource sharing (CORS)
   - Ensure it matches the configuration above

2. **Clear Browser Cache**
   - The Wails webview might cache CORS errors
   - Restart the Wails application
   - Or clear the webview cache

3. **Check Video URL Accessibility**
   - The video player shows a "Test URL" link in error messages
   - Click it to verify the video is accessible directly

## Alternative Solutions

### 1. CloudFront Distribution
Instead of serving directly from S3, use CloudFront:
- Create a CloudFront distribution for your S3 bucket
- Configure CloudFront to add CORS headers
- Update video URLs to use CloudFront domain

### 2. Public S3 Objects
Make sure your video objects are publicly readable:
- Check S3 object permissions
- Ensure bucket policy allows public read for video paths

### 3. Backend Proxy (Already Implemented)
The `GetVideoContent` method in `app.go` can proxy video requests:
- Fetches video content through Go backend
- Returns as base64 encoded data
- Bypasses CORS completely

To use the proxy approach, you would need to implement a custom HLS loader that routes all requests through `GetVideoContent`.

## Current Status
- S3 bucket has correct CORS configuration ✓
- Using DirectHLSPlayer component ✓
- Videos should play if CORS has propagated ✓

## Troubleshooting
If videos still don't play:

1. **Check Console Logs**
   - Open browser developer tools
   - Look for CORS errors or network failures
   - Check if manifest loads successfully

2. **Test Direct Access**
   - Copy the video URL from console
   - Open in a regular browser
   - Verify it plays correctly

3. **Wait for Propagation**
   - S3 CORS changes can take 5-10 minutes
   - CloudFront cache might need clearing
   - Try again after waiting

4. **Use Backend Proxy**
   - If CORS continues to fail
   - Implement the WailsHLSPlayer approach
   - Routes all video requests through Go backend