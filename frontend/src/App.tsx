import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link as RouterLink } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { ThemeProvider, CssBaseline, AppBar, Toolbar, Typography, Container, Box, Button, Menu, MenuItem } from '@mui/material';
import { AccountCircle } from '@mui/icons-material';
import { createTheme } from '@mui/material/styles';
import MovieListWithIframe from './components/MovieListWithIframe';
import MovieDetails from './components/MovieDetails';
import UserDetailsPage from './components/UserDetailsPage';
import PaymentPage from './components/PaymentPage';
import AdminPage from './components/AdminPage';
import Logo from './components/Logo';
import AuthPage from './components/AuthPage';
import ProtectedRoute from './components/ProtectedRoute';
import { store, RootState, AppDispatch } from './store/store';
import { verifyToken, logout } from './store/authSlice';
import { User } from './types/auth';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

interface AppContentProps {
  onLogout: () => void;
  user: User | null;
  isAuthenticated: boolean;
  anchorEl: null | HTMLElement;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>) => void;
  onMenuClose: () => void;
}

function AppContent({ onLogout, user, isAuthenticated, anchorEl, onMenuOpen, onMenuClose }: AppContentProps) {
  return (
    <Router>
      <AppBar position="static">
        <Toolbar>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Logo size="xlarge" />
            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', fontSize: '1.8rem', letterSpacing: '0.5px', color: 'white' }}>
              TicketsVenue
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {isAuthenticated && user?.role === 'admin' && (
              <Button
                color="inherit"
                component={RouterLink}
                to="/admin"
                sx={{ textTransform: 'none' }}
              >
                Admin Panel
              </Button>
            )}
            <Button
              color="inherit"
              component="a"
              href="http://localhost:5000/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              sx={{ textTransform: 'none' }}
            >
              API Docs
            </Button>
            {isAuthenticated && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" sx={{ color: 'white' }}>
                  Welcome, {user?.name}
                </Typography>
                <Button
                  color="inherit"
                  startIcon={<AccountCircle />}
                  onClick={onMenuOpen}
                  sx={{ textTransform: 'none' }}
                >
                  Account
                </Button>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={onMenuClose}
                >
                  <MenuItem disabled>{user?.email}</MenuItem>
                  <MenuItem disabled>Role: {user?.role ?? 'user'}</MenuItem>
                  <MenuItem onClick={onLogout}>Logout</MenuItem>
                </Menu>
              </Box>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 4 }}>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/" element={<ProtectedRoute><MovieListWithIframe /></ProtectedRoute>} />
          <Route path="/movie/:id" element={<ProtectedRoute><MovieDetails /></ProtectedRoute>} />
          <Route path="/user-details" element={<ProtectedRoute><UserDetailsPage /></ProtectedRoute>} />
          <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </Router>
  );
}

function AppWrapper() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  useEffect(() => {
    // Verify token on app load
    dispatch(verifyToken());
  }, [dispatch]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    dispatch(logout());
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppContent
        onLogout={handleLogout}
        user={user}
        isAuthenticated={isAuthenticated}
        anchorEl={anchorEl}
        onMenuOpen={handleMenuOpen}
        onMenuClose={handleMenuClose}
      />
    </ThemeProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppWrapper />
    </Provider>
  );
}

export default App;
