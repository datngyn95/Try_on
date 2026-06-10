import { createContext, useContext, useEffect, useState } from 'react';

import { http } from '../lib/http';

const STORAGE_KEY = 'try-on.session';

const AppContext = createContext(null);

function readSession() {
  if (typeof window === 'undefined') {
    return { token: null, user: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
}

function writeSession(session) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

function clearSessionStorage() {
  window.localStorage.removeItem(STORAGE_KEY);
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function AppProvider({ children }) {
  const [health, setHealth] = useState({
    status: 'idle',
    message: 'Chưa kiểm tra kết nối',
    data: null,
    checkedAt: null,
  });
  const [session, setSession] = useState(() => readSession());

  useEffect(() => {
    const bootstrapSession = async () => {
      if (!session.token) {
        return;
      }

      try {
        const { data } = await http.get('/auth/me', {
          headers: authHeaders(session.token),
        });

        setSession((current) => {
          const nextSession = {
            token: current.token,
            user: data.user,
          };
          writeSession(nextSession);
          return nextSession;
        });
      } catch {
        clearSessionStorage();
        setSession({ token: null, user: null });
      }
    };

    bootstrapSession();
  }, [session.token]);

  const checkHealth = async () => {
    setHealth((current) => ({
      ...current,
      status: 'loading',
      message: 'Đang kiểm tra backend...',
    }));

    try {
      const { data } = await http.get('/health');
      setHealth({
        status: data.status,
        message: data.database?.status === 'ok'
          ? 'Backend và Prisma đã sẵn sàng'
          : 'Backend hoạt động, database đang ở trạng thái cảnh báo',
        data,
        checkedAt: new Date().toISOString(),
      });
      return data;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Không thể kết nối đến backend';

      setHealth({
        status: 'error',
        message,
        data: null,
        checkedAt: new Date().toISOString(),
      });

      throw error;
    }
  };

  useEffect(() => {
    checkHealth().catch(() => undefined);
  }, []);

  const register = async (payload) => {
    const { data } = await http.post('/auth/register', payload);
    return data;
  };

  const login = async (payload) => {
    const { data } = await http.post('/auth/login', payload);
    const nextSession = {
      token: data.token,
      user: data.user,
    };
    setSession(nextSession);
    writeSession(nextSession);

    // Navigate to profile page after login
    if (typeof window !== 'undefined' && window.location.pathname !== '/profile') {
      window.history.pushState({}, '', '/profile');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }

    return data;
  };

  const logout = () => {
    clearSessionStorage();
    setSession({ token: null, user: null });
  };

  // Profile API calls
  const getProfile = async (token) => {
    const { data } = await http.get('/profile', {
      headers: authHeaders(token),
    });
    return data;
  };

  const updateProfile = async (formData, token) => {
    const { data } = await http.patch('/profile', formData, {
      headers: {
        ...authHeaders(token),
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  };

  const getCategories = async () => {
    const { data } = await http.get('/categories');
    return data;
  };

  const createCategory = async (payload, token) => {
    const { data } = await http.post('/categories', payload, {
      headers: authHeaders(token),
    });
    return data;
  };

  const updateCategory = async (id, payload, token) => {
    const { data } = await http.patch(`/categories/${id}`, payload, {
      headers: authHeaders(token),
    });
    return data;
  };

  const deleteCategory = async (id, token) => {
    const { data } = await http.delete(`/categories/${id}`, {
      headers: authHeaders(token),
    });
    return data;
  };

  const getProducts = async ({ categoryId } = {}) => {
    const { data } = await http.get('/products', {
      params: categoryId ? { categoryId } : undefined,
    });
    return data;
  };

  const getProduct = async (id) => {
    const { data } = await http.get(`/products/${id}`);
    return data;
  };

  const createProduct = async (formData, token) => {
    const { data } = await http.post('/products', formData, {
      headers: {
        ...authHeaders(token),
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  };

  const updateProduct = async (id, formData, token) => {
    const { data } = await http.patch(`/products/${id}`, formData, {
      headers: {
        ...authHeaders(token),
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  };

  const deleteProduct = async (id, token) => {
    const { data } = await http.delete(`/products/${id}`, {
      headers: authHeaders(token),
    });
    return data;
  };

  const tryOn = async (productId, token) => {
    const { data } = await http.post(
      '/try-on',
      { productId },
      { headers: authHeaders(token), timeout: 120000 },
    );
    return data;
  };

  const value = {
    health,
    session,
    checkHealth,
    register,
    login,
    logout,
    getProfile,
    updateProfile,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    tryOn,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }

  return context;
}
