import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import apiClient from '../api/client';
import { loginUser, clearError } from '../store/authSlice';
import { AppDispatch, RootState } from '../store/store';
import Logo from './Logo';

interface LoginProps {
  onSwitchToRegister?: () => void;
}

const Login: React.FC<LoginProps> = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  const [isCheckingBackend, setIsCheckingBackend] = useState(true);
  const [isBackendAvailable, setIsBackendAvailable] = useState(true);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const checkBackendAvailability = async () => {
    setIsCheckingBackend(true);

    try {
      await apiClient.get('/payments/health');
      setIsBackendAvailable(true);
    } catch (_error) {
      setIsBackendAvailable(false);
    } finally {
      setIsCheckingBackend(false);
    }
  };

  useEffect(() => {
    checkBackendAvailability();
  }, []);

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Invalid email format';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearError());

    if (!validateForm()) {
      return;
    }

    try {
      const result = await dispatch(loginUser({ email, password })).unwrap();
      if (result) {
        navigate('/');
      }
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          py: 4,
        }}
      >
        <Card
          sx={{
            width: '100%',
            boxShadow: 3,
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 3 }}>
              <Logo size="large" />
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                TicketsVenue
              </Typography>
            </Box>

            <Typography variant="h6" sx={{ textAlign: 'center', mb: 1, fontWeight: 600 }}>
              Welcome Back
            </Typography>

            <Typography variant="body2" sx={{ textAlign: 'center', color: '#666', mb: 3 }}>
              Sign in to your account to continue
            </Typography>

            <Divider sx={{ mb: 3 }} />

            {/* Demo Credentials Info */}
            <Alert severity="info" sx={{ mb: 2.5, fontSize: '0.875rem' }}>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                Demo Credentials:
              </Typography>
              <Typography variant="caption" sx={{ display: 'block' }}>
                User Email: demo@example.com
              </Typography>
              <Typography variant="caption" sx={{ display: 'block' }}>
                User Password: password
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                Admin Email: admin@example.com
              </Typography>
              <Typography variant="caption">
                Admin Password: Admin@123
              </Typography>
            </Alert>

            {isCheckingBackend && (
              <Alert severity="info" sx={{ mb: 2.5 }}>
                Checking backend connection...
              </Alert>
            )}

            {!isCheckingBackend && !isBackendAvailable && (
              <Alert
                severity="warning"
                sx={{ mb: 2.5 }}
                action={(
                  <Button color="inherit" size="small" onClick={checkBackendAvailability}>
                    Retry
                  </Button>
                )}
              >
                Backend is offline. Start the API at http://localhost:5000 before signing in.
              </Alert>
            )}

            {/* Error Alert */}
            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}

            {/* Form */}
            <form onSubmit={handleLogin}>
              {/* Email Field */}
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (validationErrors.email) {
                    setValidationErrors({ ...validationErrors, email: '' });
                  }
                }}
                error={!!validationErrors.email}
                helperText={validationErrors.email}
                margin="normal"
                placeholder="Enter your email"
                variant="outlined"
                disabled={isLoading}
                autoComplete="email"
              />

              {/* Password Field */}
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (validationErrors.password) {
                    setValidationErrors({ ...validationErrors, password: '' });
                  }
                }}
                error={!!validationErrors.password}
                helperText={validationErrors.password}
                margin="normal"
                placeholder="Enter your password"
                variant="outlined"
                disabled={isLoading}
                autoComplete="current-password"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleTogglePasswordVisibility}
                        edge="end"
                        disabled={isLoading}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {/* Login Button */}
              <Button
                fullWidth
                variant="contained"
                color="primary"
                size="large"
                sx={{ mt: 3, mb: 2, py: 1.2, fontWeight: 600 }}
                onClick={handleLogin}
                disabled={isLoading || isCheckingBackend || !isBackendAvailable}
              >
                {isLoading ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>

              {/* Divider */}
              <Divider sx={{ my: 2 }} />

              {/* Register Link */}
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Don't have an account?{' '}
                  <Link
                    component="button"
                    type="button"
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'none',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      if (onSwitchToRegister) {
                        onSwitchToRegister();
                      }
                    }}
                  >
                    Create an account
                  </Link>
                </Typography>
              </Box>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <Typography variant="caption" sx={{ textAlign: 'center', mt: 3, color: '#999' }}>
          © 2024 TicketsVenue. All rights reserved.
        </Typography>
      </Box>
    </Container>
  );
};

export default Login;
