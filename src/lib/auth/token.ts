import { api_base_url } from "../constants/constant";

export const saveAccessToken = (token: string) => {
  localStorage.setItem("accessToken", token);
};

export const getAccessToken = () => {
  return localStorage.getItem("accessToken");
};

export const clearAccessToken = () => {
  localStorage.removeItem("accessToken");
};

export const refreshAccessToken = async () => {
  try {
    const response = await fetch(`${api_base_url}/api/v1/auth/accesstoken`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) {
      clearAccessToken();
      throw new Error("Token refresh failed");
    }

    const data = await response.json();
    const newToken = data.data?.AccessToken || data.accessToken;

    if (newToken) {
      saveAccessToken(newToken);
      return newToken;
    }

    throw new Error("No token in response");
  } catch (error) {
    clearAccessToken();
    throw error;
  }
};
