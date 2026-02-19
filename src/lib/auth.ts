'use client';

export interface User {
  name: string;
  email: string;
}

interface StoredUser extends User {
  password?: string;
}

const USERS_KEY = 'users';
const SESSION_KEY = 'session';

// Helper to get all users from localStorage
export function getUsers(): StoredUser[] {
  if (typeof window === 'undefined') return [];
  const usersJson = localStorage.getItem(USERS_KEY);
  return usersJson ? JSON.parse(usersJson) : [];
}

// Helper to save users to localStorage
function saveUsers(users: StoredUser[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Register a new user
export async function registerUser(name: string, email: string, password: string): Promise<User | null> {
  if (typeof window === 'undefined') return null;
  const users = getUsers();
  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    throw new Error('User with this email already exists.');
  }

  const newUser: StoredUser = { name, email, password };
  users.push(newUser);
  saveUsers(users);
  
  // Automatically log in the user after registration
  return loginUser(email, password);
}

// Login a user
export async function loginUser(email: string, password: string): Promise<User | null> {
    if (typeof window === 'undefined') return null;
  const users = getUsers();
  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (user) {
    const sessionUser: User = { name: user.name, email: user.email };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  }

  return null;
}

// Logout a user
export function logoutUser() {
    if (typeof window !== 'undefined') {
        sessionStorage.removeItem(SESSION_KEY);
    }
}

// Get current session
export function getSession(): User | null {
  if (typeof window === 'undefined') return null;
  const sessionJson = sessionStorage.getItem(SESSION_KEY);
  return sessionJson ? JSON.parse(sessionJson) : null;
}
