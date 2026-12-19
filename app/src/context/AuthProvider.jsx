import { useEffect, useState, useCallback } from "react";
import { authApi } from "../api/auth.api";
import { AuthContext } from "./authContextValue";

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, company: null, loading: true });

  const refresh = useCallback(async () => {
    try {
      const { data } = await authApi.me();
      setState({ user: data.user, company: data.company, loading: false });
    } catch {
      setState({ user: null, company: null, loading: false });
    }
  }, []);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then(({ data }) => {
        if (active) setState({ user: data.user, company: data.company, loading: false });
      })
      .catch(() => {
        if (active) setState({ user: null, company: null, loading: false });
      });

    const onUnauthorized = () => setState({ user: null, company: null, loading: false });
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("auth:unauthorized", onUnauthorized);
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await authApi.login(credentials);
    setState({ user: data.user, company: data.company, loading: false });
    return data;
  };

  const logout = async () => {
    await authApi.logout().catch(() => {});
    setState({ user: null, company: null, loading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, refresh, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
