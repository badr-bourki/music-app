import Playlist from '../models/Playlist.js';
import Song from '../models/Song.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/helpers.js';

export const createPlaylist = asyncHandler(async (req, res) => {
  const { title, description, isPublic } = req.body;

  if (!title) {
    return errorResponse(res, 'Playlist title is required', 400);
  }

  const playlist = new Playlist({
    title,
    description: description || '',
    userId: req.userId,
    isPublic: isPublic || false,
  });

  await playlist.save();

  successResponse(res, playlist, 'Playlist created successfully', 201);
});

export const getUserPlaylists = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const userId = req.userId;

  const skip = (page - 1) * limit;

  const playlists = await Playlist.find({ userId })
    .skip(skip)
    .limit(parseInt(limit))
    .sort('-createdAt');

  const total = await Playlist.countDocuments({ userId });

  successResponse(res, {
    playlists,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  });
});

export const getPlaylistById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const playlist = await Playlist.findById(id).populate('songs').populate('userId', 'username displayName');

  if (!playlist) {
    return errorResponse(res, 'Playlist not found', 404);
  }

  // Check access
  if (!playlist.isPublic && playlist.userId._id.toString() !== req.userId) {
    return errorResponse(res, 'Not authorized to access this playlist', 403);
  }

  successResponse(res, playlist);
});

export const addSongToPlaylist = asyncHandler(async (req, res) => {
  const { id: playlistId, songId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    return errorResponse(res, 'Playlist not found', 404);
  }

  // Check authorization
  if (playlist.userId.toString() !== req.userId) {
    return errorResponse(res, 'Not authorized to modify this playlist', 403);
  }

  // Check if song exists
  const song = await Song.findById(songId);
  if (!song) {
    return errorResponse(res, 'Song not found', 404);
  }

  // Check if song is already in playlist
  if (playlist.songs.includes(songId)) {
    return errorResponse(res, 'Song is already in this playlist', 409);
  }

  playlist.songs.push(songId);
  await playlist.save();

  await playlist.populate('songs');

  successResponse(res, playlist, 'Song added to playlist');
});

export const removeSongFromPlaylist = asyncHandler(async (req, res) => {
  const { id: playlistId, songId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    return errorResponse(res, 'Playlist not found', 404);
  }

  // Check authorization
  if (playlist.userId.toString() !== req.userId) {
    return errorResponse(res, 'Not authorized to modify this playlist', 403);
  }

  playlist.songs = playlist.songs.filter((id) => id.toString() !== songId);
  await playlist.save();

  await playlist.populate('songs');

  successResponse(res, playlist, 'Song removed from playlist');
});

export const deletePlaylist = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const playlist = await Playlist.findById(id);
  if (!playlist) {
    return errorResponse(res, 'Playlist not found', 404);
  }

  // Check authorization
  if (playlist.userId.toString() !== req.userId) {
    return errorResponse(res, 'Not authorized to delete this playlist', 403);
  }

  await Playlist.findByIdAndDelete(id);

  successResponse(res, null, 'Playlist deleted successfully');
});

export const updatePlaylist = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, isPublic, coverUrl } = req.body;

  const playlist = await Playlist.findById(id);
  if (!playlist) {
    return errorResponse(res, 'Playlist not found', 404);
  }

  // Check authorization
  if (playlist.userId.toString() !== req.userId) {
    return errorResponse(res, 'Not authorized to modify this playlist', 403);
  }

  if (title) playlist.title = title;
  if (description !== undefined) playlist.description = description;
  if (isPublic !== undefined) playlist.isPublic = isPublic;
  if (coverUrl) playlist.coverUrl = coverUrl;

  await playlist.save();

  successResponse(res, playlist, 'Playlist updated successfully');
});
