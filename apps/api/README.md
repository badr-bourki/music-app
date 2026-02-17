# Sahllik Music - Streaming Backend API

A production-ready Node.js + Express streaming music backend API with MongoDB, JWT authentication, file uploads, and full CRUD operations for songs, playlists, and favorites.

## 🎵 Features

✅ **Authentication**
- User registration and login with JWT tokens
- Password hashing with bcrypt
- User roles (user, admin)
- Profile management

✅ **Songs Management**
- Full CRUD operations for songs
- Admin-only upload with audio and cover images
- File storage (Cloudinary or local)
- Song search and filtering by genre
- Play count tracking
- Metadata storage (title, artist, genre, duration)

✅ **Favorites System**
- Toggle favorite songs
- View user favorites with pagination
- Bulk favorite status checking

✅ **Playlists**
- Create and manage playlists
- Add/remove songs from playlists
- Public/private playlists
- Playlist metadata (title, description, cover)

✅ **Security & Performance**
- Rate limiting on auth and uploads
- Helmet security headers
- CORS configuration
- Input validation
- Comprehensive error handling

## 🏗️ Project Structure

```
apps/api/
├── src/
│   ├── config/
│   │   ├── database.js       (MongoDB connection)
│   │   └── cloudinary.js     (Cloud storage config)
│   ├── models/
│   │   ├── User.js           (User schema with password hashing)
│   │   ├── Song.js           (Song metadata schema)
│   │   ├── Favorite.js       (User favorites schema)
│   │   └── Playlist.js       (Playlist schema)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── songController.js
│   │   ├── favoriteController.js
│   │   └── playlistController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── songRoutes.js
│   │   ├── favoriteRoutes.js
│   │   └── playlistRoutes.js
│   ├── middleware/
│   │   ├── auth.js           (JWT authentication & authorization)
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   ├── utils/
│   │   ├── helpers.js        (Helper functions)
│   │   ├── token.js          (JWT token generation)
│   │   └── upload.js         (Multer configuration)
│   └── server.js             (Main entry point)
├── uploads/                  (Local file storage)
├── .env.example              (Environment variables template)
├── package.json
└── README.md
```

## 📦 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud - MongoDB Atlas)
- **Cloudinary account** (optional, for cloud storage)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd apps/api
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in `apps/api/` by copying `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` and configure:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/sahllik_music

# JWT
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=7d

# File Storage (choose one)
STORAGE_TYPE=local
# OR
STORAGE_TYPE=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas (Cloud):**
- Update `MONGODB_URI` in `.env` with your Atlas connection string

### 4. Run the Development Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`

Check health: `GET http://localhost:5000/health`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "displayName": "Display Name"
}

Response (201):
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "username": "username",
      "displayName": "Display Name",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Success",
  "data": {
    "id": "...",
    "email": "user@example.com",
    "username": "username",
    "displayName": "Display Name",
    "role": "user",
    "avatar": null,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Update Profile
```
PUT /api/auth/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "displayName": "New Name",
  "avatar": "https://example.com/avatar.jpg"
}
```

### Songs Endpoints

#### Get All Songs
```
GET /api/songs?page=1&limit=20&genre=&search=&sortBy=createdAt

Query Parameters:
  - page: Page number (default: 1)
  - limit: Items per page (default: 20)
  - genre: Filter by genre
  - search: Search in title, artist, genre
  - sortBy: createdAt | title | artist | playCount

Response (200):
{
  "success": true,
  "message": "Success",
  "data": {
    "songs": [...],
    "pagination": {
      "total": 50,
      "page": 1,
      "limit": 20,
      "pages": 3
    }
  }
}
```

#### Get Song by ID
```
GET /api/songs/:id

Note: Increments play count
```

#### Get Songs by Genre
```
GET /api/songs/genre/:genre?limit=10
```

#### Upload Song (Admin Only)
```
POST /api/songs
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

Form Data:
  - audioFile: <mp3/wav file>
  - coverImage: <jpg/png file> (optional)
  - title: string (required)
  - artist: string (required)
  - genre: string (optional)
  - duration: number in seconds (required)
  - description: string (optional)

Response (201):
{
  "success": true,
  "message": "Song uploaded successfully",
  "data": {
    "id": "...",
    "title": "Song Title",
    "artist": "Artist Name",
    "genre": "Genre",
    "duration": 180,
    "fileUrl": "https://...",
    "coverUrl": "https://...",
    "uploadedBy": { ... },
    "playCount": 0,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Update Song (Creator/Admin Only)
```
PUT /api/songs/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Title",
  "artist": "New Artist",
  "genre": "New Genre",
  "description": "New Description"
}
```

#### Delete Song (Creator/Admin Only)
```
DELETE /api/songs/:id
Authorization: Bearer <token>
```

### Favorites Endpoints

#### Toggle Favorite
```
POST /api/favorites/:songId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Added to favorites",
  "data": {
    "isFavorited": true
  }
}
```

#### Get User Favorites
```
GET /api/favorites?page=1&limit=20
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Success",
  "data": {
    "songs": [...],
    "pagination": { ... }
  }
}
```

#### Check Single Favorite Status
```
GET /api/favorites/check/:songId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Success",
  "data": {
    "isFavorited": true
  }
}
```

#### Check Multiple Favorites
```
POST /api/favorites/check/multiple
Authorization: Bearer <token>
Content-Type: application/json

{
  "songIds": ["id1", "id2", "id3"]
}

Response:
{
  "success": true,
  "message": "Success",
  "data": {
    "id1": true,
    "id2": false,
    "id3": true
  }
}
```

### Playlists Endpoints

#### Create Playlist
```
POST /api/playlists
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My Playlist",
  "description": "A cool playlist",
  "isPublic": false
}

Response (201):
{
  "success": true,
  "message": "Playlist created successfully",
  "data": {
    "id": "...",
    "title": "My Playlist",
    "description": "A cool playlist",
    "userId": "...",
    "songs": [],
    "isPublic": false,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Get User Playlists
```
GET /api/playlists?page=1&limit=20
Authorization: Bearer <token>
```

#### Get Playlist by ID
```
GET /api/playlists/:id
Authorization: Bearer <token>

Note: Allows access if playlist is public or user owns it
```

#### Update Playlist
```
PUT /api/playlists/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Title",
  "description": "New Description",
  "isPublic": true,
  "coverUrl": "https://..."
}
```

#### Add Song to Playlist
```
POST /api/playlists/:id/songs/:songId
Authorization: Bearer <token>
```

#### Remove Song from Playlist
```
DELETE /api/playlists/:id/songs/:songId
Authorization: Bearer <token>
```

#### Delete Playlist
```
DELETE /api/playlists/:id
Authorization: Bearer <token>
```

## 🔌 Frontend Integration Example

### Using Vanilla JavaScript

```javascript
const API_BASE = 'http://localhost:5000/api';
let authToken = localStorage.getItem('sahllik_token');

// ===== Auth =====
async function register(email, username, password) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, username, password })
  });
  const data = await res.json();
  if (data.success) {
    localStorage.setItem('sahllik_token', data.data.token);
    authToken = data.data.token;
  }
  return data;
}

async function login(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (data.success) {
    localStorage.setItem('sahllik_token', data.data.token);
    authToken = data.data.token;
  }
  return data;
}

// ===== Songs =====
async function getAllSongs(page = 1) {
  const res = await fetch(`${API_BASE}/songs?page=${page}&limit=20`);
  return res.json();
}

async function getSong(songId) {
  const res = await fetch(`${API_BASE}/songs/${songId}`);
  return res.json();
}

// ===== Favorites =====
async function toggleFavorite(songId) {
  const res = await fetch(`${API_BASE}/favorites/${songId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });
  return res.json();
}

async function getFavorites(page = 1) {
  const res = await fetch(`${API_BASE}/favorites?page=${page}`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  return res.json();
}

// ===== Playlists =====
async function createPlaylist(title, description) {
  const res = await fetch(`${API_BASE}/playlists`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({ title, description })
  });
  return res.json();
}

async function addSongToPlaylist(playlistId, songId) {
  const res = await fetch(`${API_BASE}/playlists/${playlistId}/songs/${songId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  return res.json();
}
```

### Using Fetch in Your Existing App.js

```javascript
// Replace static songs array with API calls
async function loadSongs() {
  const response = await fetch('http://localhost:5000/api/songs');
  const data = await response.json();
  
  if (data.success) {
    return data.data.songs;
  }
  return [];
}

// Update favorites to use API
async function toggleFav(songId) {
  const token = localStorage.getItem('sahllik_token');
  
  const response = await fetch(
    `http://localhost:5000/api/favorites/${songId}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  const data = await response.json();
  if (data.success) {
    showToast(data.message);
    refreshSongsView();
  }
}
```

## 🛡️ Security Considerations

1. **Environment Variables**: Never commit `.env` file. Use `.env.example` as template.
2. **HTTPS**: Use HTTPS in production (configure in your reverse proxy).
3. **JWT Secret**: Change `JWT_SECRET` to a strong random string in production.
4. **CORS**: Adjust `CORS_ORIGIN` to your frontend domain in production.
5. **Rate Limiting**: Currently configured; adjust in `middleware/rateLimiter.js` as needed.
6. **Password Security**: Minimum 6 characters enforced; consider stronger requirements in production.

## 📝 Docker Setup (Optional)

Create `docker-compose.yml` in the root directory:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: sahllik_music
    volumes:
      - mongo_data:/data/db

  api:
    build: ./apps/api
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://mongodb:27017/sahllik_music
      NODE_ENV: development
    depends_on:
      - mongodb
    volumes:
      - ./apps/api:/app

volumes:
  mongo_data:
```

Run with:
```bash
docker-compose up -d
```

## 🔍 Testing API Endpoints

Use the provided Postman collection saved as `sahllik-api.postman_collection.json` or import from URL.

### Quick Test Steps:

1. **Register** → Get token
2. **Login** → Get token
3. **Get Songs** → No auth needed
4. **Create Song** → Admin only (add to admin user first in DB)
5. **Toggle Favorite** → Requires auth token
6. **Create Playlist** → Requires auth token

## 📊 Database Models

### User
```javascript
{
  email: String (unique),
  username: String (unique),
  password: String (hashed),
  displayName: String,
  role: String (user | admin),
  avatar: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Song
```javascript
{
  title: String,
  artist: String,
  genre: String,
  duration: Number (seconds),
  description: String,
  fileUrl: String,
  coverUrl: String,
  uploadedBy: ObjectId (User),
  playCount: Number,
  isPublished: Boolean,
  cloudinaryId: String,
  coverCloudinaryId: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Favorite
```javascript
{
  userId: ObjectId (User),
  songId: ObjectId (Song),
  createdAt: Date,
  updatedAt: Date
}
```

### Playlist
```javascript
{
  title: String,
  description: String,
  userId: ObjectId (User),
  songs: [ObjectId] (Song[]),
  coverUrl: String,
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Make sure MongoDB is running. Start with `mongod` or use MongoDB Atlas.

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change PORT in `.env` or kill process on port 5000.

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**: Update `CORS_ORIGIN` in `.env` to include your frontend URL.

### File Upload Not Working
```
Error: ENOENT: no such file or directory
```
**Solution**: Ensure `uploads` directory exists in `apps/api/` or create it manually.

## 📄 License

MIT License - Free for personal and commercial use.

## 👨‍💻 Author

Sahllik Music Team

## 🤝 Support

For issues, feature requests, or questions, please open an issue on GitHub.

---

**Happy streaming! 🎵**
