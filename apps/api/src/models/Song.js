import mongoose from 'mongoose';

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Song title is required'],
      trim: true,
    },
    artist: {
      type: String,
      required: [true, 'Artist name is required'],
      trim: true,
    },
    genre: {
      type: String,
      trim: true,
      default: 'Unknown',
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    coverUrl: {
      type: String,
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    playCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    cloudinaryId: {
      type: String,
      default: null,
    },
    coverCloudinaryId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search performance
songSchema.index({ title: 'text', artist: 'text', genre: 'text' });

export default mongoose.model('Song', songSchema);
