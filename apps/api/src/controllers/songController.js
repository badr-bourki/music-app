import Song from '../models/Song.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/helpers.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs/promises';
import path from 'path';

export const getAllSongs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, genre, search, sortBy = 'createdAt' } = req.query;

  let query = Song.find({ isPublished: true });

  // Search
  if (search) {
    query = query.or([
      { title: { $regex: search, $options: 'i' } },
      { artist: { $regex: search, $options: 'i' } },
      { genre: { $regex: search, $options: 'i' } },
    ]);
  }

  // Filter by genre
  if (genre) {
    query = query.where('genre').equals(genre);
  }

  // Sorting
  const sortMap = {
    createdAt: '-createdAt',
    title: 'title',
    artist: 'artist',
    playCount: '-playCount',
  };

  const sortValue = sortMap[sortBy] || '-createdAt';
  query = query.sort(sortValue);

  // Pagination
  const skip = (page - 1) * limit;
  const total = await Song.countDocuments(query.getQuery());
  const songs = await query.skip(skip).limit(parseInt(limit)).populate('uploadedBy', 'username displayName');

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

export const getSongById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const song = await Song.findByIdAndUpdate(id, { $inc: { playCount: 1 } }, { new: true }).populate(
    'uploadedBy',
    'username displayName'
  );

  if (!song || !song.isPublished) {
    return errorResponse(res, 'Song not found', 404);
  }

  successResponse(res, song);
});

export const createSong = asyncHandler(async (req, res) => {
  const { title, artist, genre, duration, description } = req.body;

  // Validation
  if (!title || !artist || !duration) {
    return errorResponse(res, 'Title, artist, and duration are required', 400);
  }

  if (!req.files || !req.files.audioFile) {
    return errorResponse(res, 'Audio file is required', 400);
  }

  let fileUrl = null;
  let coverUrl = null;
  let cloudinaryId = null;
  let coverCloudinaryId = null;

  try {
    const audioFile = req.files.audioFile[0];

    // Upload to Cloudinary or use local path
    if (process.env.STORAGE_TYPE === 'cloudinary' && process.env.CLOUDINARY_CLOUD_NAME) {
      const audioResult = await cloudinary.uploader.upload(audioFile.path, {
        resource_type: 'auto',
        folder: 'sahllik_music/songs',
      });
      fileUrl = audioResult.secure_url;
      cloudinaryId = audioResult.public_id;

      // Clean up temp file
      await fs.unlink(audioFile.path);
    } else {
      // Use local storage
      fileUrl = `/uploads/${audioFile.filename}`;
    }

    // Handle cover image if provided
    if (req.files.coverImage) {
      const coverFile = req.files.coverImage[0];

      if (process.env.STORAGE_TYPE === 'cloudinary' && process.env.CLOUDINARY_CLOUD_NAME) {
        const coverResult = await cloudinary.uploader.upload(coverFile.path, {
          resource_type: 'image',
          folder: 'sahllik_music/covers',
        });
        coverUrl = coverResult.secure_url;
        coverCloudinaryId = coverResult.public_id;

        await fs.unlink(coverFile.path);
      } else {
        coverUrl = `/uploads/${coverFile.filename}`;
      }
    }

    // Create song document
    const song = new Song({
      title,
      artist,
      genre: genre || 'Unknown',
      duration: parseInt(duration),
      description: description || '',
      fileUrl,
      coverUrl,
      uploadedBy: req.userId,
      cloudinaryId,
      coverCloudinaryId,
    });

    await song.save();
    await song.populate('uploadedBy', 'username displayName');

    successResponse(res, song, 'Song uploaded successfully', 201);
  } catch (error) {
    // Cleanup files on error
    if (req.files?.audioFile) {
      try {
        await fs.unlink(req.files.audioFile[0].path);
      } catch (e) {}
    }
    if (req.files?.coverImage) {
      try {
        await fs.unlink(req.files.coverImage[0].path);
      } catch (e) {}
    }

    errorResponse(res, error.message, 400);
  }
});

export const updateSong = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, artist, genre, description } = req.body;

  const song = await Song.findById(id);
  if (!song) {
    return errorResponse(res, 'Song not found', 404);
  }

  // Check authorization
  if (song.uploadedBy.toString() !== req.userId && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to update this song', 403);
  }

  // Update fields
  if (title) song.title = title;
  if (artist) song.artist = artist;
  if (genre) song.genre = genre;
  if (description) song.description = description;

  await song.save();

  successResponse(res, song, 'Song updated successfully');
});

export const deleteSong = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const song = await Song.findById(id);
  if (!song) {
    return errorResponse(res, 'Song not found', 404);
  }

  // Check authorization
  if (song.uploadedBy.toString() !== req.userId && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to delete this song', 403);
  }

  // Delete from Cloudinary if necessary
  if (song.cloudinaryId) {
    try {
      await cloudinary.uploader.destroy(song.cloudinaryId, { resource_type: 'video' });
    } catch (error) {
      console.error('Error deleting from Cloudinary:', error);
    }
  }

  if (song.coverCloudinaryId) {
    try {
      await cloudinary.uploader.destroy(song.coverCloudinaryId);
    } catch (error) {
      console.error('Error deleting cover from Cloudinary:', error);
    }
  }

  // Delete local files if necessary
  if (!song.cloudinaryId && song.fileUrl.startsWith('/uploads')) {
    try {
      const filePath = path.join(process.cwd(), song.fileUrl);
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Error deleting local file:', error);
    }
  }

  await Song.findByIdAndDelete(id);

  successResponse(res, null, 'Song deleted successfully');
});

export const getSongsByGenre = asyncHandler(async (req, res) => {
  const { genre, limit = 10 } = req.query;

  if (!genre) {
    return errorResponse(res, 'Genre is required', 400);
  }

  const songs = await Song.find({ genre: { $regex: genre, $options: 'i' }, isPublished: true })
    .limit(parseInt(limit))
    .populate('uploadedBy', 'username displayName');

  successResponse(res, songs);
});
