// src/lib/auth.ts
import api from "./api";

export async function login(username: string, password: string) {
  try {
    const { data } = await api.post("/auth/login", { username, password });
    localStorage.setItem("token", data.access_token);

    if (data.user) {
      localStorage.setItem("user", JSON.stringify(data.user));}
    return data;
  } catch (error:any) {
    throw new Error(error.response?.data?.message || "Login failed"); // Re-throw the error for handling in the component
  }
}

export async function registerUser(username: string, email: string, password: string) {
  try {
    const { data } = await api.post("/auth/register", { username, email, password });
    return data;
  } catch (error:any) {
    throw new Error(error.response?.data?.message || "Registration failed"); // Re-throw the error for handling in the component
  }
}

export function logout() {
  localStorage.removeItem("token");
}

export function getToken() {
  return localStorage.getItem("token");
}
export function isAuthenticated() {
  return !!getToken();
}
export function getuser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}
export function setUser(user: any) {
  localStorage.setItem("user", JSON.stringify(user));
}
export async function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  try {
    const { data } = await api.get("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return data; // { id, email, ... }
  } catch (err) {
    console.error("Error fetching user:", err);
    logout();
    return null;
  }
}