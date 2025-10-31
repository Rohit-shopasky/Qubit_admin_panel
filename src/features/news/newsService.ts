import axios from "axios";
import { type NewsData } from "../../types/form";

interface ApiResponse<T> {
  data: T;
  status: number;
}

export const fetchNews = async (token: string): Promise<NewsData[]> => {
  const response = await axios.get(import.meta.env.VITE_GET_NEWS_API_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const postNews = async (
  news: NewsData,
  token: string
): Promise<ApiResponse<NewsData>> => {
  const response = await axios.post(import.meta.env.VITE_API_URL, news, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response;
};
