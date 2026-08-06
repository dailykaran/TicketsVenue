import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import MovieCreationOutlinedIcon from '@mui/icons-material/MovieCreationOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { useSelector } from 'react-redux';
import apiClient from '../api/client';
import { Movie } from '../types/movie';
import { ManagedUser } from '../types/auth';
import { RootState } from '../store/store';

interface MovieFormState {
  title: string;
  description: string;
  duration: string;
  price: string;
  trailerUrl: string;
  showtimes: string;
}

const initialMovieForm: MovieFormState = {
  title: '',
  description: '',
  duration: '',
  price: '',
  trailerUrl: '',
  showtimes: '',
};

const parseShowtimes = (value: string) => value
  .split(/[\n,]/)
  .map((entry) => entry.trim())
  .filter(Boolean);

const formatDate = (value: string) => new Date(value).toLocaleString();

const AdminPage: React.FC = () => {
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [movieForm, setMovieForm] = useState<MovieFormState>(initialMovieForm);
  const [loading, setLoading] = useState(true);
  const [submittingMovie, setSubmittingMovie] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [roleUpdateId, setRoleUpdateId] = useState<string | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [deletingMovieId, setDeletingMovieId] = useState<number | null>(null);

  const movieCountLabel = useMemo(() => `${movies.length} titles`, [movies.length]);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [moviesResponse, usersResponse] = await Promise.all([
        apiClient.get<Movie[]>('/movies'),
        apiClient.get<ManagedUser[]>('/auth/users'),
      ]);

      setMovies(moviesResponse.data);
      setUsers(usersResponse.data);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleMovieFieldChange = (field: keyof MovieFormState) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setMovieForm((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleCreateMovie = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittingMovie(true);
    setError(null);
    setMessage(null);

    try {
      const payload = {
        title: movieForm.title.trim(),
        description: movieForm.description.trim(),
        duration: Number(movieForm.duration),
        price: Number(movieForm.price),
        trailerUrl: movieForm.trailerUrl.trim(),
        showtimes: parseShowtimes(movieForm.showtimes),
      };

      const response = await apiClient.post<Movie>('/movies', payload);
      setMovies((previous) => [...previous, response.data]);
      setMovieForm(initialMovieForm);
      setMessage(`Movie "${response.data.title}" created.`);
    } catch (requestError: any) {
      const backendErrors = requestError?.response?.data?.errors;
      setError(Array.isArray(backendErrors) ? backendErrors.join(', ') : (requestError?.response?.data?.message || 'Failed to create movie.'));
    } finally {
      setSubmittingMovie(false);
    }
  };

  const handleDeleteMovie = async (movieId: number) => {
    setDeletingMovieId(movieId);
    setError(null);
    setMessage(null);

    try {
      await apiClient.delete(`/movies/${movieId}`);
      setMovies((previous) => previous.filter((movie) => movie.id !== movieId));
      setMessage('Movie removed successfully.');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to delete movie.');
    } finally {
      setDeletingMovieId(null);
    }
  };

  const handleRoleToggle = async (managedUser: ManagedUser, checked: boolean) => {
    setRoleUpdateId(managedUser.id);
    setError(null);
    setMessage(null);

    try {
      const nextRole = checked ? 'admin' : 'user';
      const response = await apiClient.patch<{ message: string; user: ManagedUser }>(`/auth/users/${managedUser.id}/role`, {
        role: nextRole,
      });

      setUsers((previous) => previous.map((user) => (
        user.id === managedUser.id ? response.data.user : user
      )));
      setMessage(`${managedUser.name} is now ${nextRole}.`);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to update role.');
    } finally {
      setRoleUpdateId(null);
    }
  };

  const handleDeleteUser = async (managedUser: ManagedUser) => {
    const isConfirmed = window.confirm(`Remove login access for ${managedUser.email}?`);
    if (!isConfirmed) {
      return;
    }

    setDeletingUserId(managedUser.id);
    setError(null);
    setMessage(null);

    try {
      await apiClient.delete(`/auth/users/${managedUser.id}`);
      setUsers((previous) => previous.filter((user) => user.id !== managedUser.id));
      setMessage(`Login access removed for ${managedUser.email}.`);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to remove user access.');
    } finally {
      setDeletingUserId(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <CircularProgress />
          <Typography>Loading admin workspace...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 4,
          color: '#102542',
          background: 'linear-gradient(135deg, #f6efe7 0%, #d8e6ff 54%, #c6f1e7 100%)',
          border: '1px solid rgba(16, 37, 66, 0.08)',
        }}
      >
        <Stack spacing={2}>
          <Chip
            icon={<AdminPanelSettingsOutlinedIcon />}
            label="Admin control room"
            sx={{ alignSelf: 'flex-start', bgcolor: 'rgba(255,255,255,0.7)' }}
          />
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Manage catalog access and user permissions.
          </Typography>
          <Typography variant="body1" sx={{ maxWidth: 760, color: 'rgba(16, 37, 66, 0.78)' }}>
            Add upcoming titles, remove outdated listings, and decide which users can operate the admin workspace.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Chip label={movieCountLabel} color="primary" variant="outlined" />
            <Chip label={`${users.filter((user) => user.role === 'admin').length} admins`} color="secondary" variant="outlined" />
            {currentUser && <Chip label={`Signed in as ${currentUser.email}`} variant="filled" />}
          </Stack>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%', borderRadius: 4 }}>
            <CardContent>
              <Stack spacing={3} component="form" onSubmit={handleCreateMovie}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <MovieCreationOutlinedIcon color="primary" />
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    Add movie
                  </Typography>
                </Stack>

                <TextField label="Title" value={movieForm.title} onChange={handleMovieFieldChange('title')} required fullWidth />
                <TextField
                  label="Description"
                  value={movieForm.description}
                  onChange={handleMovieFieldChange('description')}
                  multiline
                  minRows={4}
                  required
                  fullWidth
                />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Duration (minutes)"
                      value={movieForm.duration}
                      onChange={handleMovieFieldChange('duration')}
                      type="number"
                      inputProps={{ min: 1 }}
                      required
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Price"
                      value={movieForm.price}
                      onChange={handleMovieFieldChange('price')}
                      type="number"
                      inputProps={{ min: 0, step: '0.01' }}
                      required
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <TextField label="Trailer URL" value={movieForm.trailerUrl} onChange={handleMovieFieldChange('trailerUrl')} required fullWidth />
                <TextField
                  label="Showtimes"
                  value={movieForm.showtimes}
                  onChange={handleMovieFieldChange('showtimes')}
                  multiline
                  minRows={3}
                  required
                  helperText="Enter showtimes separated by commas or new lines, for example 10:00, 14:30, 19:15"
                  fullWidth
                />
                <Button type="submit" variant="contained" size="large" disabled={submittingMovie}>
                  {submittingMovie ? 'Creating...' : 'Create movie'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ borderRadius: 4 }}>
            <CardContent>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <MovieCreationOutlinedIcon color="primary" />
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    Current movies
                  </Typography>
                </Stack>
                <Stack spacing={2}>
                  {movies.map((movie) => (
                    <Paper key={movie.id} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                      <Stack spacing={1.5}>
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={1.5}
                          justifyContent="space-between"
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                        >
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {movie.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {movie.duration} min | ${movie.price.toFixed(2)}
                            </Typography>
                          </Box>
                          <Button
                            color="error"
                            variant="outlined"
                            startIcon={<DeleteOutlineIcon />}
                            disabled={deletingMovieId === movie.id}
                            onClick={() => handleDeleteMovie(movie.id)}
                          >
                            {deletingMovieId === movie.id ? 'Removing...' : 'Remove'}
                          </Button>
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {movie.description}
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {movie.showtimes.map((showtime) => (
                            <Chip key={`${movie.id}-${showtime}`} label={showtime} size="small" />
                          ))}
                        </Stack>
                      </Stack>
                    </Paper>
                  ))}
                  {movies.length === 0 && (
                    <Alert severity="info">No movies are available yet. Use the form to add the first one.</Alert>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ borderRadius: 4 }}>
        <CardContent>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <PeopleOutlineIcon color="primary" />
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                User permissions
              </Typography>
            </Stack>
            <Divider />
            <List disablePadding>
              {users.map((managedUser, index) => {
                const isCurrentUser = managedUser.id === currentUser?.id;

                return (
                  <Box key={managedUser.id}>
                    <ListItem
                      disableGutters
                      secondaryAction={
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Button
                            color="error"
                            variant="text"
                            size="small"
                            disabled={deletingUserId === managedUser.id || isCurrentUser}
                            onClick={() => handleDeleteUser(managedUser)}
                          >
                            {deletingUserId === managedUser.id ? 'Removing...' : 'Remove login'}
                          </Button>
                          <Typography variant="body2" color="text.secondary">
                            Admin access
                          </Typography>
                          <Switch
                            checked={managedUser.role === 'admin'}
                            disabled={roleUpdateId === managedUser.id || deletingUserId === managedUser.id || isCurrentUser}
                            onChange={(_event, checked) => handleRoleToggle(managedUser, checked)}
                          />
                        </Stack>
                      }
                      sx={{ py: 2 }}
                    >
                      <ListItemText
                        primary={
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                              {managedUser.name}
                            </Typography>
                            <Chip
                              label={managedUser.role === 'admin' ? 'Admin' : 'User'}
                              size="small"
                              color={managedUser.role === 'admin' ? 'secondary' : 'default'}
                            />
                            {isCurrentUser && <Chip label="Current account" size="small" variant="outlined" />}
                          </Stack>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary">
                              {managedUser.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Updated {formatDate(managedUser.updatedAt)}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                    {index < users.length - 1 && <Divider component="li" />}
                  </Box>
                );
              })}
            </List>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default AdminPage;