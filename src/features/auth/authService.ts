import axios from "axios";

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
}

export const loginUser = async (
  credentials: LoginCredentials
): Promise<LoginResponse> => {
  const response = await axios.post(
    import.meta.env.VITE_LOGIN_API_URL,
    credentials
  );
  return response.data;
};
