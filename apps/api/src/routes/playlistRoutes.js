import express from 'express';
import {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addSongToPlaylist,
  removeSongFromPlaylist,
  deletePlaylist,
  updatePlaylist,
} from '../controllers/playlistController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, createPlaylist);
router.get('/', authenticate, getUserPlaylists);
router.get('/:id', authenticate, getPlaylistById);

router.put('/:id', authenticate, updatePlaylist);
router.delete('/:id', authenticate, deletePlaylist);

router.post('/:id/songs/:songId', authenticate, addSongToPlaylist);
router.delete('/:id/songs/:songId', authenticate, removeSongFromPlaylist);

export default router;
