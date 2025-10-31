import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { fetchNewsThunk, updateNewsThunk } from "../features/news/newsSlice";
import {
  TextField,
  Button,
  CircularProgress,
  Card,
  CardContent,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  type SelectChangeEvent,
} from "@mui/material";
import toast from "react-hot-toast";
import type { NewsData } from "../types/form";

const EditNews: React.FC = () => {
  const { srNo } = useParams<{ srNo: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { newsItems, loading } = useAppSelector((state) => state.news);
  const token = useAppSelector((state) => state.auth.token);

  const [formData, setFormData] = useState<Omit<NewsData, "srNo"> | null>(null);
  const newsItem = newsItems.find((n) => n.srNo === Number(srNo));

  useEffect(() => {
    if (!newsItem && token) {
      dispatch(fetchNewsThunk(token));
    } else if (newsItem) {
      setFormData({
        title: newsItem.title,
        summary: newsItem.summary,
        source: newsItem.source,
        imageLink: newsItem.imageLink,
        category: newsItem.category,
        subCategory: newsItem.subCategory,
        typeOfNews: newsItem.typeOfNews,
        publisherName: newsItem.publisherName,
        dateOfNews: newsItem.dateOfNews.split("T")[0],
        scoring: newsItem.scoring,
      });
    }
  }, [newsItem, token, dispatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => (prev ? { ...prev, [name]: value } : null));
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setFormData((prev) => (prev ? { ...prev, [name]: value } : null));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData || !srNo || !token) return;

    try {
      await dispatch(
        updateNewsThunk({
          srNo: Number(srNo),
          news: formData,
          token,
        })
      ).unwrap();
      toast.success("News updated successfully!");
      navigate("/news");
    } catch {
      toast.error("Failed to update news");
    }
  };

  if (loading || !formData) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50">
        <CircularProgress size={60} />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
      <Card className="w-full max-w-4xl backdrop-blur-xl bg-white/90 shadow-2xl rounded-3xl">
        <CardContent className="p-8 md:p-12 space-y-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-linear-to-br from-yellow-500 to-orange-600 rounded-2xl shadow-lg">
              <Typography variant="h4" className="text-white font-bold">
                Edit
              </Typography>
            </div>
            <div>
              <Typography variant="h3" className="font-extrabold text-gray-900">
                Edit News
              </Typography>
              <Typography variant="body1" className="text-gray-600">
                Update article #{srNo}
              </Typography>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            <TextField
              name="title"
              label="Title"
              value={formData.title}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              name="summary"
              label="Summary"
              value={formData.summary}
              onChange={handleChange}
              fullWidth
              multiline
              rows={4}
              className="sm:col-span-2"
            />

            <TextField
              name="source"
              label="Source URL"
              value={formData.source}
              onChange={handleChange}
              fullWidth
              type="url"
            />

            <TextField
              name="imageLink"
              label="Image URL"
              value={formData.imageLink}
              onChange={handleChange}
              fullWidth
              type="url"
            />

            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                name="category"
                value={formData.category}
                onChange={handleSelectChange}
              >
                <MenuItem value="AI">AI</MenuItem>
                <MenuItem value="Marketing">Marketing</MenuItem>
                <MenuItem value="Tech">Tech</MenuItem>
              </Select>
            </FormControl>

            <TextField
              name="subCategory"
              label="Sub-Category"
              value={formData.subCategory}
              onChange={handleChange}
              fullWidth
            />

            <FormControl fullWidth>
              <InputLabel>Type of News</InputLabel>
              <Select
                name="typeOfNews"
                value={formData.typeOfNews}
                onChange={handleSelectChange}
              >
                <MenuItem value="News">News</MenuItem>
                <MenuItem value="Update">Update</MenuItem>
                <MenuItem value="Insights">Insights</MenuItem>
              </Select>
            </FormControl>

            <TextField
              name="publisherName"
              label="Publisher Name"
              value={formData.publisherName}
              onChange={handleChange}
              fullWidth
            />

            <TextField
              name="dateOfNews"
              label="Date"
              type="date"
              value={formData.dateOfNews}
              onChange={handleChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              name="scoring"
              label="Scoring"
              type="number"
              value={formData.scoring}
              onChange={handleChange}
              fullWidth
              inputProps={{ min: 1, max: 10 }}
            />

            <div className="sm:col-span-2 flex gap-3 pt-4">
              <Button
                type="button"
                variant="outlined"
                onClick={() => navigate("/news")}
                className="flex-1"
                sx={{ borderRadius: "12px" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                className="flex-1 bg-linear-to-r from-indigo-500 to-purple-600"
                sx={{ borderRadius: "12px", fontWeight: 600 }}
              >
                {loading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  "Update News"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditNews;
