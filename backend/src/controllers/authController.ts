import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { User, UserLogin, UserRegister, AuthResponse, UserRole } from '../models/User';
import { generateToken } from '../utils/jwt';
import { getUsers, saveUsers } from '../utils/userStore';

const sanitizeUser = (user: User) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const buildAuthResponse = (user: User): AuthResponse => ({
  token: generateToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  }),
  user: {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  },
});

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as UserLogin;

    // Validate input
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = getUsers();
    const user = users.find(u => u.email === normalizedEmail);

    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ message: 'Server error during login. Please contact support.' });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name } = req.body as UserRegister;

    // Validate input
    if (!email || !password || !name) {
      res.status(400).json({ message: 'Email, password, and name are required' });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ message: 'Invalid email format' });
      return;
    }

    // Validate password length
    if (password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = getUsers();

    // Check if user already exists
    if (users.some(u => u.email === normalizedEmail)) {
      res.status(409).json({ message: 'User already exists' });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      email: normalizedEmail,
      password: hashedPassword,
      name: name.trim(),
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.push(newUser);
    saveUsers(users);

    res.status(201).json(buildAuthResponse(newUser));
  } catch (error) {
    console.error('❌ Register error:', error);
    res.status(500).json({ message: 'Server error during registration. Please try again later.' });
  }
};

export const verify = (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    res.status(200).json({
      user: req.user,
      message: 'Token is valid',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const listUsers = (req: Request, res: Response): void => {
  try {
    const users = getUsers().map(sanitizeUser);
    res.status(200).json(users);
  } catch (error) {
    console.error('❌ List users error:', error);
    res.status(500).json({ message: 'Server error while fetching users.' });
  }
};

export const updateUserRole = (req: Request, res: Response): void => {
  try {
    const { userId } = req.params;
    const { role } = req.body as { role?: UserRole };

    if (role !== 'admin' && role !== 'user') {
      res.status(400).json({ message: 'Role must be either admin or user' });
      return;
    }

    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const users = getUsers();
    const userIndex = users.findIndex((user) => user.id === userId);

    if (userIndex === -1) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (users[userIndex].id === req.user.id && role !== 'admin') {
      res.status(400).json({ message: 'You cannot remove your own admin access' });
      return;
    }

    users[userIndex] = {
      ...users[userIndex],
      role,
      updatedAt: new Date(),
    };

    saveUsers(users);

    res.status(200).json({
      message: 'User role updated successfully',
      user: sanitizeUser(users[userIndex]),
    });
  } catch (error) {
    console.error('❌ Update user role error:', error);
    res.status(500).json({ message: 'Server error while updating user role.' });
  }
};

export const deleteUser = (req: Request, res: Response): void => {
  try {
    const { userId } = req.params;

    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const users = getUsers();
    const userIndex = users.findIndex((user) => user.id === userId);

    if (userIndex === -1) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (users[userIndex].id === req.user.id) {
      res.status(400).json({ message: 'You cannot remove your own login access' });
      return;
    }

    const [deletedUser] = users.splice(userIndex, 1);
    saveUsers(users);

    res.status(200).json({
      message: 'User login access removed successfully',
      user: sanitizeUser(deletedUser),
    });
  } catch (error) {
    console.error('❌ Delete user error:', error);
    res.status(500).json({ message: 'Server error while removing user access.' });
  }
};
