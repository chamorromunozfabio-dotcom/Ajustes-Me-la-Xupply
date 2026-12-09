import { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { api, getToken, setToken, clearToken } from '../api/client';
import { connectSocket, disconnectSocket, getSocket } from '../api/socket';
import { User, TenantInfo } from '../types';
import i18n from '../i18n';

export interface RegisterData {
  username: string;
  password: string;
  name: string;
  email: string;
  phone: string;
  type: 'restaurante' | 'proveedor';
  category?: string;
  nit: string;
  address: string;
  city: string;
  department?: string;
  legal_rep_name: string;
  legal_rep_document: string;
  document_type?: string;
  document_number?: string;
}

export interface RegisterResult {
  pending: true;
  entity_type: 'restaurante' | 'proveedor';
  name: string;
  verification_status: string;
  verification_token: string;
  message: string;
}

interface AuthContextValue {
  user: User | null;
  tenant: TenantInfo | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<RegisterResult>;
  logout: () => void;
  /** Recarga los datos del usuario autenticado sin cerrar sesión. */
  refreshUser: () => Promise<void>;
  /** Recarga el inquilino (plan, nombre, logo) sin cerrar sesión. */
  refreshTenant: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>(null!);

function getDisplayName(tenant: TenantInfo | null): string {
  if (tenant && tenant.name && tenant.type !== 'platform') {
    return `${tenant.name} - Xupply`;
  }
  return 'Xupply';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api<User>('/auth/me')
      .then((u) => {
        setUser(u);
        connectSocket({ userId: u.id, role: u.role, restaurantId: u.restaurant_id, supplierId: u.supplier_id });
        return api<TenantInfo>('/auth/tenant-info');
      })
      .then((t) => {
        setTenant(t);
        document.title = getDisplayName(t);
      })
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();
    if (!socket) return;
    const onSessionInvalidated = (data: any) => {
      clearToken();
      disconnectSocket();
      setUser(null);
      setTenant(null);
      // Se guarda para mostrarlo tras la recarga de /login (el aviso sobrevive
      // al cambio de página, pero no a un alert bloqueante).
      sessionStorage.setItem(
        'xupply_flash',
        data?.message || i18n.t('feedback.session_revoked')
      );
      window.location.href = '/login';
    };
    socket.on('auth:session_invalidated', onSessionInvalidated);
    return () => {
      socket.off('auth:session_invalidated', onSessionInvalidated);
    };
  }, [user]);

  const login = async (identifier: string, password: string) => {
    const clean = identifier.trim();
    const res = await api<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: clean, username: clean, password }),
    });
    setToken(res.token);
    setUser(res.user);
    connectSocket({ userId: res.user.id, role: res.user.role, restaurantId: res.user.restaurant_id, supplierId: res.user.supplier_id });
    try {
      const t = await api<TenantInfo>('/auth/tenant-info');
      setTenant(t);
      document.title = getDisplayName(t);
    } catch {
      document.title = 'Xupply';
    }
  };

  const register = async (data: RegisterData): Promise<RegisterResult> => {
    // El registro NO inicia sesión: la cuenta queda pendiente de verificación.
    return api<RegisterResult>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  };

  const logout = () => {
    clearToken();
    disconnectSocket();
    setUser(null);
    setTenant(null);
    document.title = 'Xupply';
  };

  const refreshUser = async () => {
    const u = await api<User>('/auth/me');
    setUser(u);
  };

  const refreshTenant = async () => {
    const t = await api<TenantInfo>('/auth/tenant-info');
    setTenant(t);
    document.title = getDisplayName(t);
  };

  const value = useMemo<AuthContextValue>(() => {
    if (!user) return { user, tenant, loading, login, register, logout, refreshUser, refreshTenant };
    const inIframe = typeof window !== 'undefined' && window.parent !== window;
    const previewName = typeof window !== 'undefined' && window.name.startsWith('xupply-preview:') ? window.name.slice('xupply-preview:'.length) : null;
    const previewParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('previewRole') : null;
    const isPreviewWindow = typeof window !== 'undefined' && (window.location.pathname.startsWith('/__preview/') || (inIframe && !!previewName));
    const canPreview = user.role === 'tecnico' || user.role === 'admin';
    const previewRole = isPreviewWindow && canPreview ? (previewName || previewParam) : null;
    const allowed = new Set(['admin', 'gerente', 'proveedor_admin', 'domiciliario', 'verificador']);
    if (!previewRole || !allowed.has(previewRole)) {
      return { user, tenant, loading, login, register, logout, refreshUser, refreshTenant };
    }
    const previewTenant = previewRole === 'gerente'
      ? { type: 'restaurant' as const, id: user.restaurant_id ?? 1, name: tenant?.name || 'Restaurante demo' }
      : previewRole === 'proveedor_admin'
      ? { type: 'supplier' as const, id: user.supplier_id ?? 1, name: tenant?.name || 'Proveedor demo' }
      : previewRole === 'domiciliario'
      ? { type: 'supplier' as const, id: user.supplier_id ?? 1, name: tenant?.name || 'Proveedor demo' }
      : tenant;
    return {
      user: { ...user, role: previewRole, permissions: [] },
      tenant: previewTenant,
      loading,
      login,
      register,
      logout,
      refreshUser,
      refreshTenant,
    };
  }, [user, tenant, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
