import { Request, Response } from 'express';
import { Movie } from '../models/Movie';
import fs from 'fs';
import { resolveDataFile } from '../utils/dataPaths';

const dbPath = resolveDataFile(__dirname, 'movies.json');

const readMovies = (): { movies: Movie[] } => {
  try {
    // 🔒 SECURITY: Check if file exists before reading
    if (!fs.existsSync(dbPath)) {
      console.warn(`⚠️  Movies file not found at ${dbPath}, initializing empty movies`);
      return { movies: [] };
    }
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Error reading movies file:', error);
    throw new Error('Failed to read movies database');
  }
};

const writeMovies = (data: { movies: Movie[] }): void => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Error writing movies file:', error);
    throw new Error('Failed to save movies database');
  }
};

export const getAllMovies = (req: Request, res: Response) => {
  try {
    const data = readMovies();
    res.json(data.movies);
  } catch (error) {
    console.error('❌ Error fetching movies:', error);
    res.status(500).json({ message: 'Error fetching movies. Please try again later.' });
  }
};

export const getMovie = (req: Request, res: Response) => {
  try {
    const movieId = parseInt(req.params.id);
    // 🔒 SECURITY: Validate ID is a valid number
    if (isNaN(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }
    const data = readMovies();
    const movie = data.movies.find(m => m.id === movieId);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.json(movie);
  } catch (error) {
    console.error('❌ Error fetching movie:', error);
    res.status(500).json({ message: 'Error fetching movie. Please try again later.' });
  }
};

export const createMovie = (req: Request, res: Response) => {
  try {
    // 🔒 SECURITY: Validate required fields
    const { title, description, duration, price, trailerUrl, showtimes } = req.body;
    const errors: string[] = [];

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty string');
    }
    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      errors.push('Description is required and must be a non-empty string');
    }
    if (typeof duration !== 'number' || duration <= 0 || duration > 500) {
      errors.push('Duration must be a positive number less than 500');
    }
    if (typeof price !== 'number' || price < 0 || price > 10000) {
      errors.push('Price must be a number between 0 and 10000');
    }
    if (!trailerUrl || typeof trailerUrl !== 'string' || !trailerUrl.startsWith('http')) {
      errors.push('Trailer URL is required and must be a valid URL');
    }
    if (!Array.isArray(showtimes) || showtimes.length === 0) {
      errors.push('Showtimes must be a non-empty array');
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const data = readMovies();
    const newMovie: Movie = {
      id: data.movies.length > 0 ? Math.max(...data.movies.map(m => m.id)) + 1 : 1,
      title: title.trim(),
      description: description.trim(),
      duration,
      price,
      trailerUrl,
      showtimes,
      showtimeSeats: []
    };

    data.movies.push(newMovie);
    writeMovies(data);
    res.status(201).json(newMovie);
  } catch (error) {
    console.error('❌ Error creating movie:', error);
    res.status(500).json({ message: 'Error creating movie. Please try again later.' });
  }
};

export const updateMovie = (req: Request, res: Response) => {
  try {
    const movieId = parseInt(req.params.id);
    // 🔒 SECURITY: Validate ID is a valid number
    if (isNaN(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const data = readMovies();
    const movieIndex = data.movies.findIndex(m => m.id === movieId);

    if (movieIndex === -1) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    // 🔒 SECURITY: Validate only allowed fields for update
    const { title, description, duration, price, trailerUrl, showtimes } = req.body;
    const errors: string[] = [];

    if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
      errors.push('Title must be a non-empty string');
    }
    if (description !== undefined && (typeof description !== 'string' || description.trim().length === 0)) {
      errors.push('Description must be a non-empty string');
    }
    if (duration !== undefined && (typeof duration !== 'number' || duration <= 0 || duration > 500)) {
      errors.push('Duration must be a positive number less than 500');
    }
    if (price !== undefined && (typeof price !== 'number' || price < 0 || price > 10000)) {
      errors.push('Price must be a number between 0 and 10000');
    }
    if (trailerUrl !== undefined && (typeof trailerUrl !== 'string' || !trailerUrl.startsWith('http'))) {
      errors.push('Trailer URL must be a valid URL');
    }
    if (showtimes !== undefined && (!Array.isArray(showtimes) || showtimes.length === 0)) {
      errors.push('Showtimes must be a non-empty array');
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const updatedMovie = {
      ...data.movies[movieIndex],
      ...(title !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(duration !== undefined && { duration }),
      ...(price !== undefined && { price }),
      ...(trailerUrl !== undefined && { trailerUrl }),
      ...(showtimes !== undefined && { showtimes }),
      id: movieId // Ensure ID doesn't change
    };

    data.movies[movieIndex] = updatedMovie;
    writeMovies(data);
    res.json(updatedMovie);
  } catch (error) {
    console.error('❌ Error updating movie:', error);
    res.status(500).json({ message: 'Error updating movie. Please try again later.' });
  }
};

export const deleteMovie = (req: Request, res: Response) => {
  try {
    const movieId = parseInt(req.params.id);
    // 🔒 SECURITY: Validate ID is a valid number
    if (isNaN(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const data = readMovies();
    const movieIndex = data.movies.findIndex(m => m.id === movieId);

    if (movieIndex === -1) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    data.movies.splice(movieIndex, 1);
    writeMovies(data);
    res.status(204).send();
  } catch (error) {
    console.error('❌ Error deleting movie:', error);
    res.status(500).json({ message: 'Error deleting movie. Please try again later.' });
  }
};

export const updateMovieSeats = (req: Request, res: Response) => {
  try {
    const movieId = parseInt(req.params.id);
    // 🔒 SECURITY: Validate ID is a valid number
    if (isNaN(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const data = readMovies();
    const { seats, showtime } = req.body;
    
    const movieIndex = data.movies.findIndex(m => m.id === movieId);
    if (movieIndex === -1) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    // 🔒 SECURITY: Validate that seats array is provided and is an array
    if (!Array.isArray(seats)) {
      return res.status(400).json({ message: 'Seats must be an array' });
    }

    // 🔒 SECURITY: Validate seat numbers (1-100 range)
    if (!seats.every((seat: any) => typeof seat === 'number' && seat >= 1 && seat <= 100)) {
      return res.status(400).json({ message: 'All seat numbers must be between 1 and 100' });
    }

    // 🔒 SECURITY: Check for duplicate seat IDs
    if (new Set(seats).size !== seats.length) {
      return res.status(400).json({ message: 'Duplicate seat numbers are not allowed' });
    }

    // 🔒 SECURITY: Validate showtime format (HH:MM)
    if (!showtime || typeof showtime !== 'string' || !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(showtime)) {
      return res.status(400).json({ message: 'Invalid showtime format. Use HH:MM (24-hour format)' });
    }

    // Find or create showtimeSeats entry
    if (!data.movies[movieIndex].showtimeSeats) {
      data.movies[movieIndex].showtimeSeats = [];
    }

    let showtimeSeat = data.movies[movieIndex].showtimeSeats.find(
      (s: any) => s.showtime === showtime
    );

    if (!showtimeSeat) {
      // Create new showtime entry
      showtimeSeat = {
        showtime,
        availableSeats: Array.from({ length: 100 }, (_, i) => i + 1),
        bookedSeats: []
      };
      data.movies[movieIndex].showtimeSeats.push(showtimeSeat);
    }

    // Update available seats by removing booked seats
    const bookedSeats = new Set(seats);
    const updatedAvailableSeats = showtimeSeat.availableSeats.filter(
      (seat: number) => !bookedSeats.has(seat)
    );

    // Add newly booked seats to the bookedSeats array
    const newBookedSeats = [...new Set([...showtimeSeat.bookedSeats, ...seats])];

    showtimeSeat.availableSeats = updatedAvailableSeats;
    showtimeSeat.bookedSeats = newBookedSeats;
    
    writeMovies(data);
    res.json(data.movies[movieIndex]);
  } catch (error) {
    console.error('❌ Error updating movie seats:', error);
    res.status(500).json({ message: 'Error updating movie seats. Please try again later.' });
  }
};