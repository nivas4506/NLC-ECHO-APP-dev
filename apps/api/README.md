# Music Streaming Learning Studio API

A comprehensive REST API for a music player SDK backend built with Flask, SQLAlchemy, and JWT authentication.

## Features

- **User Authentication**: JWT-based registration and login system
- **Music Management**: Full CRUD operations for tracks, albums, and artists
- **Playlist System**: Create and manage user playlists
- **Search & Filtering**: Search tracks, albums, and artists with various filters
- **Audio Streaming**: Stream audio files (endpoint ready for implementation)
- **User Profiles**: Manage user account information
- **Like System**: Users can like/unlike tracks

## Tech Stack

- **Framework**: Flask 2.3.3
- **Database**: SQLAlchemy with SQLite (easily configurable for PostgreSQL/MySQL)
- **Authentication**: Flask-JWT-Extended
- **CORS**: Flask-CORS for cross-origin requests
- **Password Hashing**: Werkzeug security

## Installation

1. **Install dependencies**:
   ```bash
   cd apps/api
   pip install -r requirements.txt
   ```

2. **Set up the database**:
   The database tables will be created automatically when you run the application.

3. **Run the API**:
   ```bash
   python main.py
   ```

4. **Access the API**:
   The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Response**:
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "is_active": true,
    "created_at": "2025-10-08T10:45:00Z",
    "updated_at": "2025-10-08T10:45:00Z"
  },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response**:
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "is_active": true,
    "created_at": "2025-10-08T10:45:00Z",
    "updated_at": "2025-10-08T10:45:00Z"
  },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <access_token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "username": "newusername",
  "email": "newemail@example.com",
  "first_name": "New Name",
  "last_name": "New Last Name"
}
```

### Music Data

#### Get Tracks
```http
GET /api/tracks?page=1&per_page=20&search=rock&artist_id=1&album_id=1&genre=rock
```

**Query Parameters**:
- `page` (int): Page number (default: 1)
- `per_page` (int): Items per page (default: 20, max: 100)
- `search` (string): Search in track titles
- `artist_id` (int): Filter by artist ID
- `album_id` (int): Filter by album ID
- `genre` (string): Filter by genre

**Response**:
```json
{
  "tracks": [
    {
      "id": 1,
      "title": "Bohemian Rhapsody",
      "duration": 355,
      "file_url": "/uploads/tracks/1.mp3",
      "cover_image_url": "/uploads/covers/1.jpg",
      "genre": "Rock",
      "play_count": 0,
      "is_active": true,
      "created_at": "2025-10-08T10:45:00Z",
      "updated_at": "2025-10-08T10:45:00Z",
      "artist": {
        "id": 1,
        "name": "Queen",
        "bio": "British rock band",
        "image_url": "/uploads/artists/1.jpg",
        "is_active": true,
        "created_at": "2025-10-08T10:45:00Z",
        "updated_at": "2025-10-08T10:45:00Z",
        "album_count": 1,
        "track_count": 1
      },
      "album": {
        "id": 1,
        "title": "A Night at the Opera",
        "description": "Classic album",
        "cover_image_url": "/uploads/albums/1.jpg",
        "release_date": "1975-11-21",
        "is_active": true,
        "created_at": "2025-10-08T10:45:00Z",
        "updated_at": "2025-10-08T10:45:00Z",
        "artist": {
          "id": 1,
          "name": "Queen",
          "bio": "British rock band",
          "image_url": "/uploads/artists/1.jpg",
          "is_active": true,
          "created_at": "2025-10-08T10:45:00Z",
          "updated_at": "2025-10-08T10:45:00Z",
          "album_count": 1,
          "track_count": 1
        },
        "track_count": 1
      },
      "like_count": 0
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 1,
    "pages": 1
  }
}
```

#### Get Single Track
```http
GET /api/tracks/{track_id}
```

#### Get Artists
```http
GET /api/artists?page=1&per_page=20&search=queen
```

#### Get Albums
```http
GET /api/albums?page=1&per_page=20&search=opera&artist_id=1
```

### Playlists

#### Get User Playlists
```http
GET /api/playlists?page=1&per_page=20
Authorization: Bearer <access_token>
```

#### Create Playlist
```http
POST /api/playlists
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "My Favorite Songs",
  "description": "A collection of my favorite tracks",
  "is_public": true
}
```

#### Add Track to Playlist
```http
POST /api/playlists/{playlist_id}/tracks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "track_id": 1
}
```

### Social Features

#### Like Track
```http
POST /api/tracks/{track_id}/like
Authorization: Bearer <access_token>
```

#### Unlike Track
```http
DELETE /api/tracks/{track_id}/like
Authorization: Bearer <access_token>
```

### Audio Streaming

#### Stream Track
```http
GET /api/stream/{track_id}
```

**Note**: This endpoint returns track metadata. Implement actual file streaming based on your storage solution (local files, cloud storage, etc.).

## Data Models

### User
- `id` (int): Unique identifier
- `username` (string): Unique username
- `email` (string): Unique email address
- `password_hash` (string): Hashed password
- `first_name` (string): User's first name
- `last_name` (string): User's last name
- `is_active` (boolean): Account status
- `created_at` (datetime): Account creation time
- `updated_at` (datetime): Last update time

### Artist
- `id` (int): Unique identifier
- `name` (string): Artist name
- `bio` (text): Artist biography
- `image_url` (string): Artist image URL
- `is_active` (boolean): Artist status
- `created_at` (datetime): Creation time
- `updated_at` (datetime): Last update time

### Album
- `id` (int): Unique identifier
- `title` (string): Album title
- `description` (text): Album description
- `cover_image_url` (string): Album cover URL
- `release_date` (date): Release date
- `is_active` (boolean): Album status
- `artist_id` (int): Associated artist ID
- `created_at` (datetime): Creation time
- `updated_at` (datetime): Last update time

### Track
- `id` (int): Unique identifier
- `title` (string): Track title
- `duration` (int): Duration in seconds
- `file_url` (string): Audio file URL
- `cover_image_url` (string): Track cover URL
- `genre` (string): Music genre
- `play_count` (int): Number of plays
- `is_active` (boolean): Track status
- `artist_id` (int): Associated artist ID
- `album_id` (int): Associated album ID
- `created_at` (datetime): Creation time
- `updated_at` (datetime): Last update time

### Playlist
- `id` (int): Unique identifier
- `name` (string): Playlist name
- `description` (text): Playlist description
- `cover_image_url` (string): Playlist cover URL
- `is_public` (boolean): Public visibility
- `is_active` (boolean): Playlist status
- `user_id` (int): Owner user ID
- `created_at` (datetime): Creation time
- `updated_at` (datetime): Last update time

## Error Handling

The API uses standard HTTP status codes and returns JSON error responses:

```json
{
  "error": "Error description"
}
```

**Common Status Codes**:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `409`: Conflict (duplicate data)
- `500`: Internal Server Error

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Configuration

Key configuration options in `main.py`:

```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///music_app.db'
app.config['JWT_SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB
```

## Development

1. **Database Migration**: Use Flask-Migrate for schema changes in production
2. **File Storage**: Implement cloud storage (AWS S3, Google Cloud Storage) for production
3. **Security**: Use strong JWT secrets and HTTPS in production
4. **Rate Limiting**: Consider implementing rate limiting for API endpoints
5. **Caching**: Add Redis caching for better performance

## Contributing

1. Follow PEP 8 style guidelines
2. Add tests for new endpoints
3. Update documentation for API changes
4. Use meaningful commit messages

## License

This project is licensed under the MIT License.