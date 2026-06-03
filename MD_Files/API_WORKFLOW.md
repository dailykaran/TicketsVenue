# API Call Workflow - Detailed Flow Diagram

This diagram shows the complete flow of API requests in the TicketsVenue application, from frontend components through the backend routes, middleware, controllers, and data sources.

## High-Level Overview

```mermaid
flowchart TD
  subgraph Client["Client / Frontend"]
    UI[User Interface]
  end

  subgraph Auth["Auth API"]
    Login[POST /api/auth/login]
    Register[POST /api/auth/register]
    Verify[GET /api/auth/verify]
  end

  subgraph Movies["Movie API (protected)"]
    ListMovies[GET /api/movies]
    GetMovie[GET /api/movies/:id]
    CreateMovie[POST /api/movies]
    UpdateMovie[PUT /api/movies/:id]
    DeleteMovie[DELETE /api/movies/:id]
    UpdateSeats[PATCH /api/movies/:id/seats]
  end

  subgraph Payments["Payment API"]
    Process[POST /api/payments/process]
    Status[GET /api/payments/status/:paymentId]
    Health[GET /api/payments/health]
  end

  UI -->|login / register| Auth
  Auth -->|returns JWT token| UI
  UI -->|Authorization: Bearer token| ListMovies
  UI -->|Authorization: Bearer token| GetMovie
  UI -->|Authorization: Bearer token| CreateMovie
  UI -->|Authorization: Bearer token| UpdateMovie
  UI -->|Authorization: Bearer token| DeleteMovie
  UI -->|Authorization: Bearer token| UpdateSeats
  UI -->|process payment| Process
  UI -->|check payment status| Status
  UI -->|health check| Health
  UI -->|verify token| Verify
```

## Detailed End-to-End Flow Diagram

Shows complete file/function paths from frontend to backend data sources:

```mermaid
flowchart TD
  subgraph FE["Frontend"]
    LoginComp["frontend/src/components/Login.tsx<br/>handleLogin()"]
    RegisterComp["frontend/src/components/Register.tsx<br/>handleRegister()"]
    VerifyComp["frontend/src/store/authSlice.ts<br/>verifyToken()"]
    FetchMovies["frontend/src/store/movieSlice.ts<br/>fetchMovies()"]
    FetchMovie["frontend/src/store/movieSlice.ts<br/>fetchMovieById(id)"]
    UpdateSeatsFE["frontend/src/store/movieSlice.ts<br/>updateMovieSeats({ movieId, bookedSeats, showtime })"]
    PaymentPage["frontend/src/components/PaymentPage.tsx<br/>processPayment()"]
    BookingSync["frontend/src/components/PaymentPage.tsx<br/>dispatch(updateMovieSeats(...))"]
  end

  subgraph APIClient["frontend/src/api/client.ts"]
    ApiClient["apiClient request interceptor<br/>adds Authorization Bearer token"]
  end

  subgraph BE["Backend"]
    Index["backend/src/index.ts<br/>app.use('/api/auth', authRoutes);<br/>app.use('/api', movieRoutes);<br/>app.use('/api/payments', paymentRoutes);"]
    AuthRoutes["backend/src/routes/authRoutes.ts<br/>POST /login<br/>POST /register<br/>GET /verify"]
    MovieRoutes["backend/src/routes/movieRoutes.ts<br/>GET /movies<br/>GET /movies/:id<br/>POST /movies<br/>PUT /movies/:id<br/>PATCH /movies/:id/seats<br/>DELETE /movies/:id"]
    PaymentRoutes["backend/src/routes/paymentRoutes.ts<br/>POST /process<br/>GET /status/:paymentId<br/>GET /health"]
    AuthMiddleware["backend/src/middleware/auth.ts<br/>authMiddleware()"]
    JwtUtil["backend/src/utils/jwt.ts<br/>extractToken() / verifyToken() / generateToken()"]
    AuthController["backend/src/controllers/authController.ts<br/>login() / register() / verify()"]
    MovieController["backend/src/controllers/movieController.ts<br/>getAllMovies() / getMovie() / createMovie() / updateMovie() / deleteMovie() / updateMovieSeats()"]
    PaymentController["backend/src/controllers/paymentController.ts<br/>processPayment() / getPaymentStatus() / healthCheck()"]
    UsersData["backend/src/data/users.json"]
    MoviesData["backend/src/data/movies.json"]
  end

  LoginComp -->|dispatch loginUser| AuthRoutes
  RegisterComp -->|dispatch registerUser| AuthRoutes
  VerifyComp -->|apiClient.get('/auth/verify')| AuthRoutes

  FetchMovies -->|apiClient.get('/movies')| MovieRoutes
  FetchMovie -->|apiClient.get('/movies/:id')| MovieRoutes
  UpdateSeatsFE -->|apiClient.patch('/movies/:movieId/seats')| MovieRoutes

  PaymentPage -->|fetch POST /payments/process| PaymentRoutes
  BookingSync -->|apiClient.patch('/movies/:movieId/seats')| MovieRoutes

  AuthRoutes -->|calls| AuthController
  AuthRoutes -->|on GET /verify| AuthMiddleware
  MovieRoutes -->|protected| AuthMiddleware
  MovieRoutes -->|calls| MovieController
  PaymentRoutes -->|calls| PaymentController

  AuthMiddleware -->|uses| JwtUtil
  AuthController -->|loads/saves| UsersData
  MovieController -->|reads/writes| MoviesData
  PaymentController -->|returns status| PaymentRoutes

  ApiClient -->|adds token| AuthRoutes
  ApiClient -->|adds token| MovieRoutes
  ApiClient -->|handles 401| FE

  PaymentPage -->|response| FE
  BookingSync -->|response| FE

  subgraph End["End State"]
    UIResponse["Browser / Redux store updated<br/>request complete"]
  end

  AuthController --> UIResponse
  MovieController --> UIResponse
  PaymentController --> UIResponse
```

## How to Read the Diagram

1. **Start Point**: Begins in a specific frontend file/function (e.g., `Login.tsx`, `PaymentPage.tsx`)
2. **API Client Layer**: Request passes through `apiClient` which adds the JWT token from localStorage
3. **Route Layer**: Backend routes receive and validate the request
4. **Middleware Layer**: Protected routes pass through `authMiddleware` which verifies the JWT token
5. **Controller Layer**: Route handlers call specific controller functions
6. **Data Layer**: Controllers read/write data from/to JSON files
7. **Response**: Data returns through the same path back to the frontend Redux store or component state
8. **End State**: Browser UI updates and request completes

## Key Features

- **Authentication**: JWT tokens stored in localStorage and sent via Authorization header
- **Protected Routes**: All movie endpoints require valid JWT token via authMiddleware
- **Payment Processing**: Local payment processing without external services
- **Seat Management**: Real-time seat availability tracking with showtime support
- **Error Handling**: 401 errors trigger automatic logout and redirect to login
