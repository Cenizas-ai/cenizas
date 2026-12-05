import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore, setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(!!tokenStore.get());

  const clear = useCallback(() => { tokenStore.set(null); setAdmin(null); }, []);

  useEffect(() => {
    setUnauthorizedHandler(clear);
    if (!tokenStore.get()) return;
    api('/auth/me').then((r) => setAdmin(r.admin)).catch(clear).finally(() => setChecking(false));
  }, [clear]);

  const login = useCallback(async (email, password, remember) => {
    const r = await api('/auth/login', { method: 'POST', body: { email, password }, auth: false });
    tokenStore.set(r.token, remember);
    setAdmin(r.admin);
    return r.admin;
  }, []);

  const logout = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* token may already be invalid */ }
    clear();
  }, [clear]);

  const value = useMemo(() => ({ admin, setAdmin, checking, login, logout }), [admin, checking, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
