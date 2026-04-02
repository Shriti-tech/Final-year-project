import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/campusApi';
import { formatApiError } from '../utils/formatters';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smart-campus-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      localStorage.setItem('smart-campus-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('smart-campus-user');
    }
  }, [user]);

  useEffect(() => {
    const token = localStorage.getItem('smart-campus-token');
    if (!token) {
      setBootstrapping(false);
      return;
    }

    authApi.me()
      .then(({ data }) => setUser(data))
      .catch(() => {
        localStorage.removeItem('smart-campus-token');
        localStorage.removeItem('smart-campus-user');
        setUser(null);
      })
      .finally(() => setBootstrapping(false));
  }, []);

  const completeAuth = (data) => {
    localStorage.setItem('smart-campus-token', data.token);
    setUser(data.user);
    const route = data.user.role === 'ADMIN' ? '/admin' : data.user.role === 'FACULTY' ? '/faculty' : '/student';
    navigate(route, { replace: true });
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await authApi.login(credentials);
      completeAuth(data);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: formatApiError(error, 'Login failed.') };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await authApi.register(payload);
      return { ok: true, message: data.message, status: data.status };
    } catch (error) {
      return { ok: false, message: formatApiError(error, 'Registration failed.') };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('smart-campus-token');
    localStorage.removeItem('smart-campus-user');
    setUser(null);
    navigate('/login', { replace: true });
  };

  const value = useMemo(() => ({ user, loading, bootstrapping, login, register, logout }), [user, loading, bootstrapping]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
