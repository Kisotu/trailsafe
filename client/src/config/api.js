const trimTrailingSlash = (url) => url.replace(/\/$/, "");

const envApiUrl = import.meta.env.VITE_API_URL?.trim();
const host =
  typeof window !== "undefined" ? window.location.hostname : "localhost";
const protocol =
  typeof window !== "undefined" ? window.location.protocol : "http:";
const localApiFallback = `${protocol}//${host}:3000`;

// Prefer explicit env var; fall back to localhost for local development.
export const API_URL = trimTrailingSlash(
  envApiUrl && /^https?:\/\//.test(envApiUrl)
    ? envApiUrl
    : localApiFallback,
);
