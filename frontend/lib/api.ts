import axios from "axios";
import { getToken, clearAuth } from "./auth";

/** Instance Axios configurée pour l'API ATS */
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

/** Intercepteur de requête : ajoute le token JWT si présent */
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Intercepteur de réponse : redirige vers /login si le token est invalide (401) */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuth();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

/**
 * Convertit une URL relative renvoyée par l'API (ex: /uploads/resumes/xxx.pdf)
 * en URL absolue vers l'origine du backend (sans le préfixe /api/v1).
 * Si l'URL est déjà absolue (http(s)://...), elle est retournée telle quelle.
 */
export function buildFileUrl(relativeUrl: string | null | undefined): string | null {
  if (!relativeUrl) return null;
  if (/^https?:\/\//i.test(relativeUrl)) return relativeUrl;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "";
  // Retire un éventuel suffixe "/api/v1" pour obtenir l'origine
  const origin = base.replace(/\/api\/v\d+\/?$/, "").replace(/\/$/, "");
  return `${origin}${relativeUrl.startsWith("/") ? "" : "/"}${relativeUrl}`;
}

/** Extrait le message d'erreur lisible depuis une réponse API NestJS */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (!data) return "Une erreur réseau est survenue.";
    if (Array.isArray(data.message)) return data.message.join(", ");
    if (typeof data.message === "string") return data.message;
  }
  return "Une erreur inattendue est survenue.";
}
