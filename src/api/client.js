// Talks to the Laravel API. Its address comes from VITE_API_URL in .env.

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is missing. Copy .env.example to .env.");
}

export class ApiError extends Error {
  /**
   * @param {number} status HTTP status, or 0 if the server couldn't be reached
   * @param {string} message Safe to show to the user
   * @param {Record<string, string[]>} errors Validation messages per field
   */
  constructor(status, message, errors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let token = null;

/** The login token to send with every request, or null when logged out. */
export function setToken(newToken) {
  token = newToken;
}

let handleUnauthorized = () => {};

/** Called whenever the API says the user isn't logged in. */
export function onUnauthorized(handler) {
  handleUnauthorized = handler;
}

/**
 * @param {string} path e.g. "/api/me"
 * @param {{ method?: string, body?: object }} options
 * @returns {Promise<any>} The parsed JSON, or null if there is none
 */
export async function api(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "omit",
    });
  } catch {
    throw unreachable();
  }
  return parse(response);
}

async function parse(response) {
  if (response.status === 204) {
    return null;
  }

  const isJson = response.headers.get("Content-Type")?.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;

  if (response.ok && data !== null) {
    return data;
  }
  if (response.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "Please log in.");
  }
  if (response.status === 422) {
    throw new ApiError(422, data?.message ?? "Please check what you entered.", data?.errors);
  }
  if (response.status === 429) {
    throw new ApiError(429, "Too many attempts. Please wait a minute and try again.");
  }
  // Not JSON means something other than Laravel answered.
  if (!isJson) {
    throw unreachable();
  }
  throw new ApiError(response.status, "Something went wrong. Please try again.");
}

function unreachable() {
  return new ApiError(0, "Can't reach the server. Check your connection and try again.");
}
