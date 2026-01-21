import axios from "axios";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  token: string;
}

export const loginUser = async (
  credentials: LoginCredentials,
  retryCount = 0
): Promise<LoginResponse> => {
  const basicAuth = btoa(`${credentials.email}:${credentials.password}`);

  try {
    const response = await axios.post(
      import.meta.env.VITE_LOGIN_API_URL,
      {
        email: credentials.email,
        password: credentials.password,
      },
      {
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/json",
        },
        timeout: 15000, // 15 second timeout
      }
    );

    return response.data;
  } catch (error) {
    // Retry on network errors or timeouts (max 2 retries)
    if (retryCount < 2) {
      const isNetworkError =
        axios.isAxiosError(error) &&
        (!error.response ||
          error.code === "ECONNABORTED" ||
          error.code === "ERR_NETWORK");

      if (isNetworkError) {
        // Wait before retry: 1s, then 2s
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * (retryCount + 1))
        );
        return loginUser(credentials, retryCount + 1);
      }
    }
    throw error;
  }
};
