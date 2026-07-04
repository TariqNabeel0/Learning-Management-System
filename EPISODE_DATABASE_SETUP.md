# Episode and Module Database Setup

## Database Configuration

- **Database Type**: MongoDB
- **Database Name**: `lms_db` (configurable via `MONGODB_DATABASE` environment variable)
- **Connection String**: `mongodb://localhost:27017` (configurable via `MONGODB_URI`)

## Collections

### 1. `modules` Collection
Stores course modules with the following structure:

```json
{
  "_id": ObjectId,
  "course_id": "string",
  "title": "string",
  "description": "string", 
  "order": number,
  "episodes": [ObjectId], // Array of episode IDs
  "created_at": Date,
  "updated_at": Date
}
```

**Indexes:**
- `course_id`: Single field index
- `course_id + order`: Compound index
- `title + description`: Text index for search

### 2. `episodes` Collection
Stores video episodes with the following structure:

```json
{
  "_id": ObjectId,
  "course_id": "string",
  "module_id": "string",
  "title": "string",
  "description": "string",
  "duration": "string",
  "order": number,
  "is_locked": boolean,
  "is_completed": boolean,
  "thumbnail": "string",
  "video_url": "string",
  "has_sequential_dependency": boolean,
  "uploaded_file_name": "string",
  "created_at": Date,
  "updated_at": Date
}
```

**Indexes:**
- `course_id`: Single field index
- `module_id`: Single field index  
- `module_id + order`: Compound index
- `title + description`: Text index for search

## API Endpoints (Wails)

### Module Endpoints
- `GetModules(filter)` - Get modules with filtering
- `GetModulesByCourse(courseID)` - Get all modules for a course (with episodes populated)
- `GetModuleByID(id)` - Get single module
- `CreateModule(request)` - Create new module
- `UpdateModule(id, request)` - Update module
- `DeleteModule(id)` - Delete module and its episodes

### Episode Endpoints
- `GetEpisodesByCourse(courseID)` - Get all episodes for a course
- `GetEpisodesByModule(moduleID)` - Get all episodes for a module
- `GetEpisodeByID(id)` - Get single episode
- `CreateEpisode(request)` - Create new episode
- `UpdateEpisode(id, request)` - Update episode
- `DeleteEpisode(id)` - Delete episode
- `UpdateEpisodeCompletion(id, isCompleted)` - Update completion status

## Backend Implementation

### Created Files:
1. `/internal/models/module.go` - Module model and DTOs
2. `/internal/models/episode.go` - Episode model and DTOs
3. `/internal/models/module_response.go` - Response model with populated episodes
4. `/internal/repositories/module_repository.go` - Module database operations
5. `/internal/repositories/episode_repository.go` - Episode database operations
6. Updated `/app.go` - Added API endpoints

### Key Features:
- Episodes are stored as references (ObjectIDs) in modules
- When fetching modules, episodes are populated automatically
- Cascade delete: Deleting a module deletes all its episodes
- Bidirectional updates: Creating/deleting episodes updates the module's episode list
- String IDs in API responses for frontend compatibility

## Frontend Integration

The frontend's `moduleService.ts` can now use the real backend instead of localStorage:

```typescript
// The hasBackendSupport() function will now return true
// All module/episode operations will use MongoDB

// Example:
const modules = await window.go.main.App.GetModulesByCourse(courseId);
```

## Migration from localStorage

To migrate existing data from localStorage to MongoDB:

1. Export data from browser localStorage
2. Use the API endpoints to recreate modules and episodes
3. Update video URLs if needed

## Notes

- Episode video URLs should point to the HLS master playlist (`.m3u8` files)
- Thumbnails can be stored as S3 URLs
- The `is_completed` field tracks user progress
- The `is_locked` field controls access restrictions