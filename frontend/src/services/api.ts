import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const TOKEN_KEY = "access_token";

// Save JWT token securely
export async function saveAccessToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// Retrieve JWT token
export async function getAccessToken() {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

// Remove JWT token (logout)
export async function removeAccessToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// API request function
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = false,
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Attach JWT for protected endpoints
  if (requiresAuth) {
    const token = await getAccessToken();

    if (!token) {
      throw new Error("Please log in to continue.");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const responseText = await response.text();

  let data: any = null;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    throw new Error("Invalid response from server.");
  }

  if (!response.ok) {
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : "Request failed. Please try again.",
    );
  }

  return data as T;
}
