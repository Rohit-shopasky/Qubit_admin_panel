import axios from "axios";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export const loginUser = async (
  credentials: LoginCredentials
): Promise<LoginResponse> => {
  const response = await axios.post(import.meta.env.VITE_LOGIN_API_URL, {
    email: credentials.email,
    password: credentials.password,
  });

  return response.data;
};
