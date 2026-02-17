import express from 'express';
import {
  toggleFavorite,
  getFavorites,
  checkFavorite,
  checkMultipleFavorites,
} from '../controllers/favoriteController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/:songId', authenticate, toggleFavorite);
router.get('/', authenticate, getFavorites);
router.get('/check/:songId', authenticate, checkFavorite);
router.post('/check/multiple', authenticate, checkMultipleFavorites);

export default router;
