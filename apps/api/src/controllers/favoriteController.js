import Favorite from '../models/Favorite.js';
import Song from '../models/Song.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/helpers.js';

export const toggleFavorite = asyncHandler(async (req, res) => {
  const { songId } = req.params;
  const userId = req.userId;

  // Check if song exists
  const song = await Song.findById(songId);
  if (!song) {
    return errorResponse(res, 'Song not found', 404);
  }

  // Check if already favorited
  const existing = await Favorite.findOne({ userId, songId });

  if (existing) {
    // Remove from favorites
    await Favorite.findByIdAndDelete(existing._id);
    successResponse(res, { isFavorited: false }, 'Removed from favorites');
  } else {
    // Add to favorites
    const favorite = new Favorite({ userId, songId });
    await favorite.save();
    successResponse(res, { isFavorited: true }, 'Added to favorites', 201);
  }
});

export const getFavorites = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const userId = req.userId;

  const skip = (page - 1) * limit;

  const favorites = await Favorite.find({ userId })
    .populate('songId')
    .skip(skip)
    .limit(parseInt(limit))
    .sort('-createdAt');

  const total = await Favorite.countDocuments({ userId });

  // Extract songs from favorites
  const songs = favorites.map((fav) => fav.songId);

  successResponse(res, {
    songs,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  });
});

export const checkFavorite = asyncHandler(async (req, res) => {
  const { songId } = req.params;
  const userId = req.userId;

  const isFavorited = await Favorite.findOne({ userId, songId });

  successResponse(res, { isFavorited: !!isFavorited });
});

export const checkMultipleFavorites = asyncHandler(async (req, res) => {
  const { songIds } = req.body;
  const userId = req.userId;

  if (!Array.isArray(songIds)) {
    return errorResponse(res, 'songIds must be an array', 400);
  }

  const favorites = await Favorite.find({
    userId,
    songId: { $in: songIds },
  });

  const favoriteMap = {};
  songIds.forEach((id) => {
    favoriteMap[id] = false;
  });

  favorites.forEach((fav) => {
    favoriteMap[fav.songId] = true;
  });

  successResponse(res, favoriteMap);
});
