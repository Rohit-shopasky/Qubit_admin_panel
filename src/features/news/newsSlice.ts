import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosConfig";
import type { NewsData } from "../../types/form";

const API_URL = import.meta.env.VITE_GET_NEWS_API_URL as string;

interface NewsState {
  newsItems: NewsData[];
  loading: boolean;
  error: string | null;
}

const initialState: NewsState = {
  newsItems: [],
  loading: false,
  error: null,
};

export const fetchNewsThunk = createAsyncThunk(
  "news/fetchAll",
  async (token: string, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data as NewsData[];
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch news"
      );
    }
  }
);

export const postNewsThunk = createAsyncThunk(
  "news/post",
  async (
    { news, token }: { news: Omit<NewsData, "srNo">; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.post(API_URL, news, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data as NewsData;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        err.response?.data?.message || "Failed to post news"
      );
    }
  }
);

export const deleteNewsThunk = createAsyncThunk(
  "news/delete",
  async (
    { srNo, token }: { srNo: number; token: string },
    { rejectWithValue }
  ) => {
    try {
      await axiosInstance.delete(`${API_URL}/${srNo}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return srNo;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete news"
      );
    }
  }
);

export const updateNewsThunk = createAsyncThunk(
  "news/update",
  async (
    {
      srNo,
      news,
      token,
    }: { srNo: number; news: Omit<NewsData, "srNo">; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.put(`${API_URL}/${srNo}`, news, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data as NewsData;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        err.response?.data?.message || "Failed to update news"
      );
    }
  }
);

const newsSlice = createSlice({
  name: "news",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNewsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchNewsThunk.fulfilled,
        (state, action: PayloadAction<NewsData[]>) => {
          state.loading = false;
          state.newsItems = action.payload;
        }
      )
      .addCase(fetchNewsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(postNewsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        postNewsThunk.fulfilled,
        (state, action: PayloadAction<NewsData>) => {
          state.loading = false;
          state.newsItems.unshift(action.payload); // Add to top
        }
      )
      .addCase(postNewsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder.addCase(
      deleteNewsThunk.fulfilled,
      (state, action: PayloadAction<number>) => {
        state.newsItems = state.newsItems.filter(
          (n) => n.srNo !== action.payload
        );
      }
    );

    builder.addCase(
      updateNewsThunk.fulfilled,
      (state, action: PayloadAction<NewsData>) => {
        const index = state.newsItems.findIndex(
          (n) => n.srNo === action.payload.srNo
        );
        if (index !== -1) {
          state.newsItems[index] = action.payload;
        }
      }
    );
  },
});

export const { clearError } = newsSlice.actions;
export default newsSlice.reducer;
