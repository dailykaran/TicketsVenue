import bcrypt from 'bcrypt';
import fs from 'fs';
import { User, UserRole } from '../models/User';
import { resolveDataFile } from './dataPaths';

const USERS_FILE = resolveDataFile(__dirname, 'users.json');

const normalizeRole = (role: unknown): UserRole => role === 'admin' ? 'admin' : 'user';

const normalizeUser = (user: Partial<User> & Record<string, unknown>): User => ({
  id: String(user.id ?? Date.now()),
  email: String(user.email ?? '').trim().toLowerCase(),
  password: typeof user.password === 'string' ? user.password : '',
  name: typeof user.name === 'string' && user.name.trim().length > 0 ? user.name.trim() : 'User',
  role: normalizeRole(user.role),
  createdAt: user.createdAt ? new Date(user.createdAt) : new Date(),
  updatedAt: user.updatedAt ? new Date(user.updatedAt) : new Date(),
});

const serializeUsers = (users: User[]) => users.map((user) => ({
  ...user,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
}));

export const getUsers = (): User[] => {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      console.warn(`⚠️  Users file not found at ${USERS_FILE}, initializing empty users`);
      return [];
    }

    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      console.warn('⚠️  Users file is not an array, resetting to empty list');
      return [];
    }

    return parsed.map((user) => normalizeUser(user));
  } catch (error) {
    console.error('❌ Error reading users file:', error);
    return [];
  }
};

export const saveUsers = (users: User[]): void => {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(serializeUsers(users), null, 2));
  } catch (error) {
    console.error('❌ Error writing users file:', error);
    throw error;
  }
};

interface AdminCredentials {
  email: string;
  password: string;
  name: string;
}

export const ensureAdminUser = async ({ email, password, name }: AdminCredentials): Promise<void> => {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!normalizedEmail || !password || !trimmedName) {
    console.warn('⚠️  Admin credentials are incomplete; skipping admin bootstrap.');
    return;
  }

  const users = getUsers();
  const existingUserIndex = users.findIndex((user) => user.email === normalizedEmail);
  const hashedPassword = await bcrypt.hash(password, 10);
  const now = new Date();

  if (existingUserIndex >= 0) {
    const existingUser = users[existingUserIndex];
    users[existingUserIndex] = {
      ...existingUser,
      email: normalizedEmail,
      password: hashedPassword,
      name: trimmedName,
      role: 'admin',
      updatedAt: now,
    };
  } else {
    users.push({
      id: Date.now().toString(),
      email: normalizedEmail,
      password: hashedPassword,
      name: trimmedName,
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    });
  }

  saveUsers(users);
  console.log(`✅ Admin user is ready for ${normalizedEmail}`);
};
