/**
 * Sahllik Music API Client
 * 
 * This file contains all API calls and integration examples.
 * Use this in your existing frontend (index.html/app.js)
 * 
 * What to do:
 * 1. Copy this file to your project
 * 2. Import it: <script src="sahllik-api.js"></script>
 * 3. Replace static songs array with API calls
 * 4. Add login/register UI
 */

// ===== Configuration =====
const API_BASE = 'http://localhost:5000/api';
let authToken = localStorage.getItem('sahllik_token') || null;
let currentUser = null;

// Check if user is logged in on page load
localStorage.getItem('sahllik_user') && 
  (currentUser = JSON.parse(localStorage.getItem('sahllik_user')));

// ===== Helper Function =====

/**
 * Fetch with error handling
 */
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add token if authenticated
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error.message);
    throw error;
  }
}

// ===== AUTHENTICATION =====

/**
 * Register a new user
 * @param {string} email - User email
 * @param {string} username - Username
 * @param {string} password - Password
 * @param {string} displayName - Display name
 * @returns {Object} User and token
 */
async function registerUser(email, username, password, displayName = '') {
  try {
    const response = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        username,
        password,
        displayName: displayName || username,
      }),
    });

    if (response.success) {
      authToken = response.data.token;
      currentUser = response.data.user;

      // Save to localStorage
      localStorage.setItem('sahllik_token', authToken);
      localStorage.setItem('sahllik_user', JSON.stringify(currentUser));

      showToast(`Welcome, ${currentUser.displayName}! 👋`);
    }

    return response;
  } catch (error) {
    showToast(`Registration failed: ${error.message}`, 'error');
    return { success: false, message: error.message };
  }
}

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Object} User and token
 */
async function loginUser(email, password) {
  try {
    const response = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success) {
      authToken = response.data.token;
      currentUser = response.data.user;

      // Save to localStorage
      localStorage.setItem('sahllik_token', authToken);
      localStorage.setItem('sahllik_user', JSON.stringify(currentUser));

      showToast(`Welcome back, ${currentUser.displayName}! 🎵`);
    }

    return response;
  } catch (error) {
    showToast(`Login failed: ${error.message}`, 'error');
    return { success: false, message: error.message };
  }
}

/**
 * Logout user
 */
function logoutUser() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('sahllik_token');
  localStorage.removeItem('sahllik_user');
  showToast('Logged out 👋');
}

/**
 * Get current user info
 */
async function getCurrentUser() {
  if (!authToken) return null;

  try {
    const response = await apiCall('/auth/me', {
      method: 'GET',
    });

    if (response.success) {
      currentUser = response.data;
      localStorage.setItem('sahllik_user', JSON.stringify(currentUser));
      return currentUser;
    }
  } catch (error) {
    console.error('Failed to get current user:', error);
    // Token might be invalid
    logoutUser();
  }

  return null;
}

/**
 * Update user profile
 */
async function updateUserProfile(displayName, avatar) {
  try {
    const response = await apiCall('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({ displayName, avatar }),
    });

    if (response.success) {
      currentUser = response.data;
      localStorage.setItem('sahllik_user', JSON.stringify(currentUser));
      showToast('Profile updated! ✨');
    }

    return response;
  } catch (error) {
    showToast(`Profile update failed: ${error.message}`, 'error');
    return { success: false };
  }
}

// ===== SONGS =====

/**
 * Get all songs with pagination and search
 */
async function getSongs(page = 1, limit = 20, options = {}) {
  try {
    const { genre, search, sortBy = 'createdAt' } = options;

    let endpoint = `/songs?page=${page}&limit=${limit}&sortBy=${sortBy}`;

    if (genre) {
      endpoint += `&genre=${encodeURIComponent(genre)}`;
    }
    if (search) {
      endpoint += `&search=${encodeURIComponent(search)}`;
    }

    const response = await apiCall(endpoint);
    return response;
  } catch (error) {
    console.error('Failed to fetch songs:', error);
    return { success: false, data: { songs: [], pagination: {} } };
  }
}

/**
 * Get single song by ID
 * Increments play count
 */
async function getSong(songId) {
  try {
    const response = await apiCall(`/songs/${songId}`);
    return response;
  } catch (error) {
    console.error('Failed to get song:', error);
    return { success: false };
  }
}

/**
 * Search songs
 */
async function searchSongs(searchTerm, limit = 20) {
  return getSongs(1, limit, { search: searchTerm });
}

/**
 * Get songs by genre
 */
async function getSongsByGenre(genre, limit = 10) {
  try {
    const response = await apiCall(`/songs/genre/${encodeURIComponent(genre)}?limit=${limit}`);
    return response;
  } catch (error) {
    console.error('Failed to get songs by genre:', error);
    return { success: false, data: [] };
  }
}

/**
 * Upload song (Admin only)
 */
async function uploadSong(formData) {
  if (!currentUser || currentUser.role !== 'admin') {
    showToast('Only admins can upload songs', 'error');
    return { success: false };
  }

  try {
    const response = await fetch(`${API_BASE}/songs`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
      body: formData, // Don't stringify FormData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    showToast('Song uploaded successfully! 🎵');
    return data;
  } catch (error) {
    showToast(`Upload failed: ${error.message}`, 'error');
    return { success: false, message: error.message };
  }
}

/**
 * Helper to create FormData for song upload
 */
function createSongFormData(audioFile, metadata) {
  const formData = new FormData();

  formData.append('audioFile', audioFile);
  formData.append('title', metadata.title);
  formData.append('artist', metadata.artist);
  formData.append('genre', metadata.genre || 'Unknown');
  formData.append('duration', metadata.duration);

  if (metadata.coverImage) {
    formData.append('coverImage', metadata.coverImage);
  }

  if (metadata.description) {
    formData.append('description', metadata.description);
  }

  return formData;
}

/**
 * Update song metadata
 */
async function updateSong(songId, updates) {
  try {
    const response = await apiCall(`/songs/${songId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    if (response.success) {
      showToast('Song updated! ✨');
    }

    return response;
  } catch (error) {
    showToast(`Update failed: ${error.message}`, 'error');
    return { success: false };
  }
}

/**
 * Delete song
 */
async function deleteSong(songId) {
  try {
    const response = await apiCall(`/songs/${songId}`, {
      method: 'DELETE',
    });

    if (response.success) {
      showToast('Song deleted 🗑️');
    }

    return response;
  } catch (error) {
    showToast(`Delete failed: ${error.message}`, 'error');
    return { success: false };
  }
}

// ===== FAVORITES =====

/**
 * Toggle favorite a song
 */
async function toggleFavorite(songId) {
  if (!authToken) {
    showToast('Please login first 🔐', 'warning');
    return { success: false };
  }

  try {
    const response = await apiCall(`/favorites/${songId}`, {
      method: 'POST',
    });

    if (response.success) {
      const message = response.data.isFavorited ? 'Added to favorites ❤️' : 'Removed from favorites 💔';
      showToast(message);
    }

    return response;
  } catch (error) {
    showToast(`Error: ${error.message}`, 'error');
    return { success: false };
  }
}

/**
 * Get user favorites
 */
async function getFavorites(page = 1, limit = 20) {
  if (!authToken) {
    return { success: false, data: { songs: [] } };
  }

  try {
    const response = await apiCall(`/favorites?page=${page}&limit=${limit}`);
    return response;
  } catch (error) {
    console.error('Failed to get favorites:', error);
    return { success: false, data: { songs: [] } };
  }
}

/**
 * Check if song is favorited
 */
async function isSongFavorited(songId) {
  if (!authToken) {
    return false;
  }

  try {
    const response = await apiCall(`/favorites/check/${songId}`);
    return response.success ? response.data.isFavorited : false;
  } catch (error) {
    console.error('Failed to check favorite:', error);
    return false;
  }
}

/**
 * Check multiple songs favorite status
 */
async function checkMultipleFavorites(songIds) {
  if (!authToken) {
    return {};
  }

  try {
    const response = await apiCall('/favorites/check/multiple', {
      method: 'POST',
      body: JSON.stringify({ songIds }),
    });

    return response.success ? response.data : {};
  } catch (error) {
    console.error('Failed to check favorites:', error);
    return {};
  }
}

// ===== PLAYLISTS =====

/**
 * Create playlist
 */
async function createPlaylist(title, description = '', isPublic = false) {
  if (!authToken) {
    showToast('Please login first 🔐', 'warning');
    return { success: false };
  }

  try {
    const response = await apiCall('/playlists', {
      method: 'POST',
      body: JSON.stringify({ title, description, isPublic }),
    });

    if (response.success) {
      showToast(`Playlist "${title}" created! 🎵`);
    }

    return response;
  } catch (error) {
    showToast(`Create playlist failed: ${error.message}`, 'error');
    return { success: false };
  }
}

/**
 * Get user playlists
 */
async function getUserPlaylists(page = 1, limit = 20) {
  if (!authToken) {
    return { success: false, data: { playlists: [] } };
  }

  try {
    const response = await apiCall(`/playlists?page=${page}&limit=${limit}`);
    return response;
  } catch (error) {
    console.error('Failed to get playlists:', error);
    return { success: false, data: { playlists: [] } };
  }
}

/**
 * Get playlist details
 */
async function getPlaylist(playlistId) {
  if (!authToken) {
    return { success: false };
  }

  try {
    const response = await apiCall(`/playlists/${playlistId}`);
    return response;
  } catch (error) {
    console.error('Failed to get playlist:', error);
    return { success: false };
  }
}

/**
 * Add song to playlist
 */
async function addSongToPlaylist(playlistId, songId) {
  try {
    const response = await apiCall(`/playlists/${playlistId}/songs/${songId}`, {
      method: 'POST',
    });

    if (response.success) {
      showToast('Added to playlist! 🎵');
    }

    return response;
  } catch (error) {
    showToast(`Error: ${error.message}`, 'error');
    return { success: false };
  }
}

/**
 * Remove song from playlist
 */
async function removeSongFromPlaylist(playlistId, songId) {
  try {
    const response = await apiCall(`/playlists/${playlistId}/songs/${songId}`, {
      method: 'DELETE',
    });

    if (response.success) {
      showToast('Removed from playlist 👋');
    }

    return response;
  } catch (error) {
    showToast(`Error: ${error.message}`, 'error');
    return { success: false };
  }
}

/**
 * Update playlist
 */
async function updatePlaylist(playlistId, updates) {
  try {
    const response = await apiCall(`/playlists/${playlistId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    if (response.success) {
      showToast('Playlist updated! ✨');
    }

    return response;
  } catch (error) {
    showToast(`Update failed: ${error.message}`, 'error');
    return { success: false };
  }
}

/**
 * Delete playlist
 */
async function deletePlaylist(playlistId) {
  try {
    const response = await apiCall(`/playlists/${playlistId}`, {
      method: 'DELETE',
    });

    if (response.success) {
      showToast('Playlist deleted 🗑️');
    }

    return response;
  } catch (error) {
    showToast(`Delete failed: ${error.message}`, 'error');
    return { success: false };
  }
}

// ===== INTEGRATION EXAMPLE =====

/**
 * Initialize app with songs from API
 * Call this instead of using static songs array
 */
async function initializeApp() {
  try {
    // Check if user is logged in
    if (authToken) {
      await getCurrentUser();
    }

    // Load songs from API
    const songsResponse = await getSongs();

    if (songsResponse.success) {
      return songsResponse.data.songs;
    }

    return [];
  } catch (error) {
    console.error('Failed to initialize app:', error);
    return [];
  }
}

// ===== EXPORT FOR USE =====

// If using modules:
// export { registerUser, loginUser, logoutUser, getSongs, toggleFavorite, ... }

// If using in HTML script:
// These functions are globally available
