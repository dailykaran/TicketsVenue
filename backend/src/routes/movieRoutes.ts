import { Router } from 'express';
import {
  getAllMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  updateMovieSeats
} from '../controllers/movieController';
import { authMiddleware, requireAdmin } from '../middleware/auth';

const router = Router();

// � Protected - Get all movies
router.get('/movies', authMiddleware, getAllMovies);

// 🔒 Protected - Get a specific movie
router.get('/movies/:id', authMiddleware, getMovie);

// 🔒 Protected - Create a new movie
router.post('/movies', authMiddleware, requireAdmin, createMovie);

// 🔒 Protected - Update a movie
router.put('/movies/:id', authMiddleware, requireAdmin, updateMovie);

// 🔒 Protected - Delete a movie
router.delete('/movies/:id', authMiddleware, requireAdmin, deleteMovie);

// 🔒 Protected - Update movie seats
router.patch('/movies/:id/seats', authMiddleware, updateMovieSeats);

export default router;