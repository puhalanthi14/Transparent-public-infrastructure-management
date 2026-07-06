import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Intercept fetch requests to /api/* to append API Base URL, include credentials and format JSON payloads automatically
const originalFetch = window.fetch;
window.fetch = function (input, init) {
  let url = typeof input === "string" ? input : (input instanceof Request ? input.url : "");
  const finalInit: RequestInit = init || {};

  const baseUrl = ((import.meta as any).env?.VITE_API_BASE_URL as string) || "";

  // Rewrite /api/ endpoints to absolute production URLs if VITE_API_BASE_URL is configured
  if (url.startsWith("/api/")) {
    if (baseUrl) {
      const cleanBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
      url = `${cleanBase}${url}`;
    }
  } else if (url.startsWith("http://") || url.startsWith("https://")) {
    // If it's already an absolute URL, check if we need to enforce base URL replacement for localhost references
    if (baseUrl && (url.includes("localhost:3000") || url.includes("127.0.0.1:3000"))) {
      const pathPart = url.split("/api/")[1];
      if (pathPart) {
        const cleanBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
        url = `${cleanBase}/api/${pathPart}`;
      }
    }
  }

  // CRITICAL: Always include credentials for cross-domain cookie management in production deployment (e.g. Vercel)
  finalInit.credentials = "include";

  // Automatically append application/json header for POST/PUT/PATCH with body if not already present,
  // while ensuring we do not disrupt FormData uploads (which must let the browser set the boundary headers).
  if (finalInit.body && !(finalInit.body instanceof FormData)) {
    const headers = new Headers(finalInit.headers || {});
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    finalInit.headers = headers;
  }

  // Handle execution based on input types
  if (typeof input === "string") {
    return originalFetch(url, finalInit);
  } else if (input instanceof Request) {
    const headersObj: Record<string, string> = {};
    input.headers.forEach((val, key) => {
      headersObj[key] = val;
    });

    if (finalInit.headers) {
      new Headers(finalInit.headers).forEach((val, key) => {
        headersObj[key] = val;
      });
    }

    const newRequest = new Request(url, {
      method: finalInit.method || input.method,
      headers: headersObj,
      body: finalInit.body || input.body,
      credentials: "include",
      mode: finalInit.mode || input.mode,
      cache: finalInit.cache || input.cache,
      redirect: finalInit.redirect || input.redirect,
      referrer: finalInit.referrer || input.referrer,
      integrity: finalInit.integrity || input.integrity,
      keepalive: finalInit.keepalive || input.keepalive,
      signal: finalInit.signal || input.signal,
    });
    return originalFetch(newRequest);
  }

  return originalFetch(input, init);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

