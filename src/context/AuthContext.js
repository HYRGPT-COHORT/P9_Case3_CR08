import { createContext, useEffect, useState } from "react";
import { loginUser } from "../services/userService";

export const AuthContext = createContext();

const STORAGE_KEY = "auth_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  }, [user]);

  const login = async (email, password, role) => {
    try {
      const response = await loginUser(email, password, role);

      if (response.status === 200) {
        const userData = response.data; 
        setUser(userData);
        return { status: "success", data: userData };
      }

      return { status: "error", message: response.data.message || "Login failed" };
    } catch (error) {
      return { status: "error", message: error.response?.data?.message || error.response?.data || "Login failed" || "Login failed" };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};