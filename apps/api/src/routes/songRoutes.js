import express from 'express';
import {
  getAllSongs,
  getSongById,
  createSong,
  updateSong,
  deleteSong,
  getSongsByGenre,
} from '../controllers/songController.js';
import { authenticate, adminOnly } from '../middleware/auth.js';
import { uploadFields } from '../utils/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', getAllSongs);
router.get('/genre/:genre', getSongsByGenre);
router.get('/:id', getSongById);

router.post('/', authenticate, adminOnly, uploadLimiter, uploadFields([
  { name: 'audioFile', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 },
]), createSong);

router.put('/:id', authenticate, updateSong);
router.delete('/:id', authenticate, deleteSong);

export default router;
