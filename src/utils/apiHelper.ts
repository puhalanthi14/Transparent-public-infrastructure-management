/**
 * Reusable Production-Ready API Helper for Swarajya-TIMS
 * Suitable for Vercel (Frontend) + Cloud Backend hosting environments
 */

const getApiBaseUrl = (): string => {
  const baseUrl = ((import.meta as any).env?.VITE_API_BASE_URL as string) || "";
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
};

export interface FetchOptions extends RequestInit {
  bodyData?: any;
}

/**
 * Reusable fetch wrapper for cross-domain and local authenticated requests.
 * Automatically adds proper API Base URL, Content-Type headers, and credentials.
 */
export async function apiFetch(endpoint: string, options: FetchOptions = {}): Promise<Response> {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  
  // Construct final URL
  const url = `${baseUrl}${cleanEndpoint}`;

  // Build headers
  const headers = new Headers(options.headers || {});
  
  // Automatically set Content-Type to application/json if there is bodyData and it is not FormData
  let finalBody = options.body;
  if (options.bodyData !== undefined) {
    if (options.bodyData instanceof FormData) {
      finalBody = options.bodyData;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      finalBody = JSON.stringify(options.bodyData);
    }
  }

  const finalOptions: RequestInit = {
    ...options,
    headers,
    body: finalBody,
    // CRITICAL: Always include credentials for cross-domain cookie validation
    credentials: "include",
  };

  return fetch(url, finalOptions);
}
