'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to get initial auth state from localStorage
const getInitialAuthState = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('isAuthenticated') === 'true';
  }
  return false;
};

// Helper function to get initial last activity time from localStorage
const getInitialLastActivity = () => {
  if (typeof window !== 'undefined') {
    const storedLastActivity = localStorage.getItem('lastActivity');
    if (storedLastActivity) {
      return parseInt(storedLastActivity, 10);
    }
  }
  return 0;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuthState);
  const [lastActivity, setLastActivity] = useState(getInitialLastActivity);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setLastActivity(0);
    // Remove from localStorage
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('lastActivity');
  }, []);

  // Track user activity
  useEffect(() => {
    if (!isAuthenticated) return;

    // Save authentication state to localStorage
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('lastActivity', lastActivity.toString());

    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
    ];
    const updateActivity = () => {
      const now = Date.now();
      setLastActivity(now);
      // Update localStorage with latest activity
      localStorage.setItem('lastActivity', now.toString());
    };

    activityEvents.forEach((event) => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [isAuthenticated, lastActivity]);

  // Check for inactivity every minute
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const inactiveTime = now - lastActivity;
      const twentyMinutes = 20 * 60 * 1000; // 20 minutes in milliseconds

      if (lastActivity > 0 && inactiveTime > twentyMinutes) {
        logout();
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [isAuthenticated, lastActivity, logout]);

  const login = (username: string, password: string): boolean => {
    // Hard-coded credentials for now
    if (username === 'admin' && password === 'password') {
      setIsAuthenticated(true);
      const now = Date.now();
      setLastActivity(now);
      // Save to localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('lastActivity', now.toString());
      return true;
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
