import {
  getAccessToken,
  refreshAccessToken,
  clearAccessToken,
} from "../auth/token";

const API_BASE_URL = ""; // Uses relative URLs

export interface ApiResponse<T> {
  message?: string;
  data: T;
  statusCode?: number;
  statusCodeMessage?: string;
}

export class ApiClient {
  private static instance: ApiClient;

  private constructor() {}

  static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  private async fetchWithToken(
    url: string,
    options: RequestInit = {},
    isRetry = false
  ): Promise<Response> {
    const token = getAccessToken();

    // Fix: use Record<string, string> to allow Authorization header
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>), // safely merge existing headers
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`; // set Authorization
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
      credentials: "include", // ensure cookies are sent
    });

    // If unauthorized and not a retry, try to refresh token
    if (response.status === 401 && !isRetry) {
      try {
        await refreshAccessToken();
        return this.fetchWithToken(url, options, true);
      } catch (error) {
        clearAccessToken();
        // window.location.href = "/auth/login";
        throw error;
      }
    }

    return response;
  }

  async get<T>(url: string): Promise<T> {
    const response = await this.fetchWithToken(url, {
      method: "GET",
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.data || data;
  }

  async post<T>(url: string, body?: unknown): Promise<T> {
    const response = await this.fetchWithToken(url, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.data || data;
  }

  async put<T>(url: string, body?: unknown): Promise<T> {
    const response = await this.fetchWithToken(url, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.data || data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.fetchWithToken(url, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.data || data;
  }
}

export const apiClient = ApiClient.getInstance();
