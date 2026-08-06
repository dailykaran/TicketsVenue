import './config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger';
import movieRoutes from './routes/movieRoutes';
import paymentRoutes from './routes/paymentRoutes';
import authRoutes from './routes/authRoutes';
import { generalLimiter } from './middleware/rateLimiter';
import { ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD, FRONTEND_URL } from './config';
import { ensureAdminUser } from './utils/userStore';
import { resolveDataFile } from './utils/dataPaths';

const app = express();

// 🔒 SECURITY: Restrict CORS to specific origins
const allowedOrigins: string[] = [
  'http://localhost:3000',
  'http://localhost:3001',
  FRONTEND_URL
].filter((origin): origin is string => !!origin);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
}));

// 🔒 SECURITY: Apply global rate limiting
app.use(generalLimiter);

// 🔒 SECURITY: Limit request payload size
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: false }));

// 🔒 SECURITY: Add security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  // 🔒 SECURITY: Protect against clickjacking (allow only same-origin iframe embedding)
  if (req.path.startsWith('/movie-viewer')) {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    // Allow safe iframe embedding with restricted CSP
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'self' http://localhost:3000 http://localhost:3001");
  } else {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'");
  }
  
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api', movieRoutes);
app.use('/api/payments', paymentRoutes);

// Swagger UI for local API documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/api/docs.json', (_req, res) => {
  res.json(swaggerDocument);
});

// 📺 HTML Movie Viewer for iframe embedding
app.get('/movie-viewer/:id', async (req, res) => {
  try {
    const movieId = parseInt(req.params.id);
    // 🔒 SECURITY: Validate ID is a valid number
    if (isNaN(movieId) || movieId <= 0) {
      return res.status(400).send('<h1>Invalid Movie ID</h1>');
    }
    
    const fs = require('fs');
    const moviesPath = resolveDataFile(__dirname, 'movies.json');
    const moviesData = JSON.parse(fs.readFileSync(moviesPath, 'utf-8'));
    const movie = moviesData.movies.find((m: any) => m.id === movieId);
    
    if (!movie) {
      return res.status(404).send('<h1>Movie Not Found</h1>');
    }
    
    // 🔒 SECURITY: Helper function to escape HTML
    const escapeHtml = (text: string): string => {
      const map: {[key: string]: string} = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };
      return text.replace(/[&<>"']/g, (char) => map[char]);
    };
    
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(movie.title)} - Movie Details</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #1a1f3a; color: #fff; padding: 20px; }
          .container { max-width: 800px; margin: 0 auto; }
          .movie-title { font-size: 2em; font-weight: bold; color: #1976d2; margin: 20px 0; word-wrap: break-word; }
          .movie-details { background: rgba(26, 31, 58, 0.8); padding: 15px; border-radius: 8px; margin-bottom: 15px; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #333; }
          .detail-label { font-weight: bold; color: #1976d2; }
          .detail-value { color: #ccc; }
          .description { background: rgba(26, 31, 58, 0.8); padding: 15px; border-radius: 8px; line-height: 1.6; word-wrap: break-word; }
          .showtimes { background: rgba(26, 31, 58, 0.8); padding: 15px; border-radius: 8px; margin-top: 15px; }
          .showtimes h3 { color: #1976d2; margin-bottom: 12px; }
          .showtime-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(80px, 1fr)); gap: 8px; }
          .showtime-btn { padding: 8px; background: #2a2f4a; border: 2px solid #1976d2; color: #1976d2; border-radius: 4px; cursor: pointer; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1 class="movie-title">${escapeHtml(movie.title)}</h1>
          <div class="movie-details">
            <div class="detail-row"><span class="detail-label">Duration:</span><span class="detail-value">${movie.duration} min</span></div>
            <div class="detail-row"><span class="detail-label">Price:</span><span class="detail-value">₹${movie.price}</span></div>
          </div>
          <div class="description"><strong>Description:</strong><p style="margin-top: 8px;">${escapeHtml(movie.description)}</p></div>
          <div class="showtimes"><h3>Available Showtimes</h3><div class="showtime-grid">${movie.showtimes.map((time: string) => `<button class="showtime-btn">${escapeHtml(time)}</button>`).join('')}</div></div>
        </div>
      </body>
      </html>
    `;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('Error rendering movie viewer:', error);
    res.status(500).send('<h1>Error Loading Movie</h1>');
  }
});

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  await ensureAdminUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    name: ADMIN_NAME,
  });

  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.syscall !== 'listen') {
      throw error;
    }

    const bind = typeof PORT === 'string'
      ? `Pipe ${PORT}`
      : `Port ${PORT}`;

    if (error.code === 'EADDRINUSE') {
      console.error(`${bind} is already in use. Please stop the process using the port or set a different PORT in your environment.`);
      process.exit(1);
    }

    throw error;
  });
};

startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});