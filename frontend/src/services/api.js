import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "X-Requested-With": "EmberDesk" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isSessionCheck = error.config?.url === "/auth/me";
    const onLoginPage = window.location.pathname === "/login";
    if (error.response?.status === 401 && !isSessionCheck && !onLoginPage) {
      window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export default api;
