import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import api from "../services/api";

const legacyStorageKeys = ["emberdesk_token", "emberdesk_user"];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    legacyStorageKeys.forEach((key) => localStorage.removeItem(key));

    let cancelled = false;
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (!cancelled) setUser(data);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password, remember) => {
    const { data } = await api.post("/auth/login", {
      email,
      password,
      remember,
    });
    setUser(data);
    return data;
  };

  const updateCompany = (company) =>
    setUser((current) => ({
      ...current,
      company: { ...current.company, ...company },
    }));

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: user === undefined,
        login,
        logout,
        updateCompany,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
