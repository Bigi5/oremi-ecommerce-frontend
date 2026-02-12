import axios, { AxiosInstance } from "axios";

// ✅ Crée une instance Axios
const api: AxiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000/api", // ton backend Laravel
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  // withCredentials n'est pas nécessaire si tu utilises Bearer token
  withCredentials: false,
});

// ✅ Intercepteur pour ajouter automatiquement le token Bearer
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_token"); // ⚡ doit correspondre à ce que tu stockes
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ Intercepteur pour gérer les erreurs globales (facultatif mais utile)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Token invalide ou expiré. Veuillez vous reconnecter.");
      localStorage.removeItem("admin_token");
      window.location.href = "/admin/login"; // redirection forcée si token invalide
    }
    return Promise.reject(error);
  }
);

export default api;
