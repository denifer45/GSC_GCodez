// httpClient.js
import axios from "axios";

const ENV = import.meta.env.VITE_ENV ?? "PRODLOCAL";

export const http = axios.create({
  baseURL:
    ENV === "LOCAL"
      ? "http://localhost:4011/api/"
      : ENV === "PRODLOCAL"
        ? "http://192.168.1.11:4011/api/"
        : "https://api.gcodez.com/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

// ===================== REQUEST INTERCEPTOR =====================
http.interceptors.request.use((config) => {
  let token = null;

  try {
    // AuthStore uses sessionStorage with key 'auth-storage'
    let storage = sessionStorage.getItem("auth-storage");

    // ✅ PROD FIX: fallback to localStorage
    if (!storage) {
      storage = localStorage.getItem("auth-storage");
    }

    if (storage) {
      const parsed = JSON.parse(storage);
      token = parsed.state?.token;
    }
  } catch (e) {
    console.error("Error reading token from storage", e);
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ===================== RESPONSE INTERCEPTOR =====================
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isStudentRoute = window.location.pathname.startsWith("/student");

      // ✅ ONLY student dashboard → show session terminated modal
      if (
        isStudentRoute &&
        error.response.data?.message === "SESSION_TERMINATED"
      ) {
        window.dispatchEvent(new Event("session-terminated"));
      } else {
        // ✅ All other cases (admin/trainer/public/expired token)
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);
