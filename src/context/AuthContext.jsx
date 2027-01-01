import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../utils/apiClient.js';

const AuthContext = createContext(null);

// Shares the logged-in user with every component, so we do not pass it through props.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // When the app opens, ask the server if the cookie belongs to a logged-in user
  useEffect(() => {
    api
      .getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null)) // a 401 simply means nobody is logged in
      .finally(() => setIsLoading(false));
  }, []);

  async function login(values) {
    const data = await api.login(values);
    setUser(data.user);
  }

  async function signup(values) {
    const data = await api.signup(values);
    setUser(data.user);
  }

  async function logout() {
    await api.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
