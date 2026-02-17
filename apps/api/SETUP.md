# Setup Instructions for Sahllik Music Backend

This guide will walk you through setting up the complete Sahllik Music streaming backend.

## Prerequisites

- Node.js v16+ (Download from https://nodejs.org)
- MongoDB (Install locally or use MongoDB Atlas cloud service)
- npm or yarn package manager
- Git (for version control)

## Step 1: Install Node.js and npm

### Windows
1. Download Node.js LTS from https://nodejs.org
2. Run the installer and follow the prompts
3. Verify installation:
```bash
node --version
npm --version
```

### macOS
```bash
# Using Homebrew
brew install node
```

### Linux
```bash
# Ubuntu/Debian
sudo apt-get install nodejs npm
```

## Step 2: Set Up MongoDB

### Option A: Local MongoDB Installation

#### Windows
1. Download MongoDB Community from https://www.mongodb.com/try/download/community
2. Run installer with default settings
3. MongoDB will be installed as a service and auto-start

#### macOS
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu)
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**Verify MongoDB is running:**
```bash
mongosh  # or mongo for older versions
> exit
```

### Option B: MongoDB Atlas (Cloud) - RECOMMENDED for production

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a new project
4. Create a cluster (choose free tier)
5. Create a database user with username/password
6. Add your IP address to network access
7. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/sahllik_music`
8. Copy this connection string to `.env` file as `MONGODB_URI`

## Step 3: Clone and Setup Project

```bash
# Navigate to project directory
cd apps/api

# Install dependencies
npm install
```

## Step 4: Configure Environment Variables

### Create .env file:

```bash
# Copy example file
cp .env.example .env

# Edit .env with your editor
```

### Edit .env file with these values:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database - Choose one option:
# Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/sahllik_music

# OR MongoDB Atlas (Cloud):
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sahllik_music

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_should_be_long_and_random_12345
JWT_EXPIRE=7d

# File Storage - Choose one:

# Option 1: Local Storage (default)
STORAGE_TYPE=local
UPLOAD_TEMP_DIR=./uploads
UPLOAD_MAX_SIZE=52428800

# Option 2: Cloudinary (Cloud Storage)
STORAGE_TYPE=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# CORS Configuration (add your frontend URL)
CORS_ORIGIN=http://localhost:3000,http://localhost:5173,http://localhost

# Admin Configuration
ADMIN_EMAIL=admin@sahllik.com
ADMIN_PASSWORD=AdminPassword123!
```

## Step 5: Create Uploads Directory

If using local storage, create the uploads folder:

```bash
mkdir uploads
```

## Step 6: Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

You should see:
```
✅ MongoDB connected successfully
✅ Sahllik Music API Server Running
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 Server: http://localhost:5000
🔗 API: http://localhost:5000/api
📊 Health: http://localhost:5000/health
🌍 Environment: development
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Step 7: Test the API

### Using cURL (Command Line)

```bash
# Check health
curl http://localhost:5000/health

# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123"
  }'

# Login user
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Get all songs
curl http://localhost:5000/api/songs
```

### Using Postman (Recommended)

1. Download Postman from https://www.postman.com
2. Import the collection file: `POSTMAN_COLLECTION.json`
3. Set variables:
   - `TOKEN`: Paste token from login response
   - `SONG_ID`: Paste song ID from get songs response
   - `PLAYLIST_ID`: Paste playlist ID from create playlist response
4. Start testing endpoints!

## Step 8: Optional - Setup Cloudinary for Cloud Storage

### Why Cloudinary?
- No server storage needed
- Automatic image/video optimization
- CDN distribution
- Free tier: 25GB storage

### Setup Steps:

1. Go to https://cloudinary.com
2. Sign up for free account
3. Go to Dashboard
4. Copy your:
   - Cloud Name
   - API Key
   - API Secret

5. Update `.env`:
```env
STORAGE_TYPE=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

6. Restart server

## Step 9: Create Admin User (Optional)

To enable song uploads, you need an admin user. You can:

### Option 1: Direct MongoDB Update

```bash
# Using MongoDB directly
mongosh

# Select database
use sahllik_music

# Find your user
db.users.find({email: "test@example.com"})

# Update role to admin
db.users.updateOne(
  {email: "test@example.com"},
  {$set: {role: "admin"}}
)

# Verify
db.users.findOne({email: "test@example.com"})

# Exit
exit
```

### Option 2: Register and Update

1. Register via API
2. Get the user ID from response
3. Use MongoDB to change role to "admin"

## Step 10: Connect Frontend

### In your existing app.js, replace static songs with API calls:

```javascript
// Old: const songs = [...]
// New: Fetch from API

const API_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('sahllik_token') || null;

// Fetch songs at startup
async function initializeApp() {
  try {
    const response = await fetch(`${API_URL}/songs`);
    const data = await response.json();
    
    if (data.success) {
      // data.data.songs contains the songs array
      renderSongs(data.data.songs);
    }
  } catch (error) {
    console.error('Failed to fetch songs:', error);
  }
}

// Update toggle favorite function
async function toggleFav(songId) {
  if (!authToken) {
    showToast('Please login first');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/favorites/${songId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();
    
    if (data.success) {
      showToast(data.message);
      updateFavButton();
      refreshSongsView();
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
  }
}

// Add login/register handlers
async function handleLogin(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  
  if (data.success) {
    authToken = data.data.token;
    localStorage.setItem('sahllik_token', authToken);
    showToast('Login successful!');
    // Reload songs or redirect
  } else {
    showToast(data.message);
  }
}

// Call on app start
initializeApp();
```

## Troubleshooting

### Problem: "MongoDB connection failed"
**Solution:**
- Ensure MongoDB is running: `mongod` or check Status on Windows Services
- Check MONGODB_URI in .env is correct
- If using Atlas, whitelist your IP address

### Problem: "Port 5000 already in use"
**Solution:**
```bash
# Kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env
```

### Problem: "Uploads directory not found"
**Solution:**
```bash
mkdir uploads
# Ensure write permissions
chmod 755 uploads
```

### Problem: "CORS error when calling from frontend"
**Solution:**
- Check CORS_ORIGIN in .env includes your frontend URL
- Restart server after changing .env

### Problem: "File upload not working"
**Solution:**
- Check `uploads` directory exists with write permissions
- Verify STORAGE_TYPE in .env
- If using Cloudinary, verify credentials

### Problem: "Cloudinary upload fails"
**Solution:**
- Verify CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
- Test credentials on Cloudinary dashboard
- Check environment variables are set in .env

## Advanced Configuration

### Change JWT Secret
```env
# Generate a strong random secret
JWT_SECRET=your_very_long_random_string_minimum_32_chars
```

### Change Upload Size Limit
```env
# Default 50MB, change to what you need (in bytes)
UPLOAD_MAX_SIZE=104857600  # 100MB
```

### Configure Multiple CORS Origins
```env
CORS_ORIGIN=http://localhost:3000,http://localhost:5173,https://yourdomain.com
```

## Deployment (Quick Guide)

### Deploy to Heroku

1. Create Heroku account at https://heroku.com
2. Install Heroku CLI
3. In project directory:
```bash
heroku login
heroku create your-app-name
git push heroku main
```

4. Set environment variables:
```bash
heroku config:set \
  MONGODB_URI=your_mongodb_uri \
  JWT_SECRET=your_secret \
  NODE_ENV=production
```

### Deploy to DigitalOcean/AWS/Azure

1. Create server instance
2. Install Node.js and MongoDB
3. Clone repository
4. Setup .env with production values
5. Use PM2 for process management:
```bash
npm install -g pm2
pm2 start src/server.js --name "sahllik-api"
pm2 startup
pm2 save
```

## Next Steps

1. ✅ Backend API running
2. ✅ Connect your frontend
3. 🔄 Test all endpoints with Postman
4. 📤 Upload some sample songs
5. 🎵 Start streaming!

## Getting Help

### Check logs for errors:
```bash
# Terminal where server is running shows all logs
# Look for error messages starting with ❌
```

### API Documentation:
See `README.md` in the same directory for detailed API documentation.

### Common Error Codes:
- 400: Bad Request (check request data)
- 401: Unauthorized (invalid token)
- 403: Forbidden (no permission)
- 404: Not Found (resource doesn't exist)
- 409: Conflict (duplicate email/username)
- 500: Server Error (check logs)

---

**Now you're ready to stream! 🎵**
