// User Model
export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  password: string; // hashed password
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserRegister extends UserLogin {
  name: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
}

export interface TokenPayload {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}
