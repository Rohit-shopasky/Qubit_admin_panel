import React, { useEffect } from "react";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { newsSchema } from "../utils/validationSchema";
import { useNavigate, useLocation } from "react-router-dom";
import type { NewsItem } from "../types/news";
import {
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Box,
  Divider,
  Chip,
} from "@mui/material";
import { FiArrowRight } from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";

import * as yup from "yup";

type FormData = yup.InferType<typeof newsSchema>;

interface Field {
  name: keyof FormData;
  label: string;
  placeholder: string;
  type?: "text" | "url" | "date" | "number";
  multiline?: true;
  rows?: number;
  min?: number;
  max?: number;
}

const fields: readonly Field[] = [
  { name: "title", label: "Title", placeholder: "Enter title" },
  {
    name: "summary",
    label: "Summary",
    placeholder: "Write a short summary",
    multiline: true,
    rows: 3,
  },
  { name: "source", label: "Source", placeholder: "Enter source name" },
  {
    name: "imageLink",
    label: "Image URL (optional)",
    placeholder: "Image link (e.g., https://example.com/image.jpg)",
    type: "url",
  },
  { name: "category", label: "Category", placeholder: "Enter Category" },
  {
    name: "subCategory",
    label: "Sub-Category",
    placeholder: "Enter sub-category",
  },
  {
    name: "typeOfNews",
    label: "Type",
    placeholder: "e.g. Article, Blog, Trending, News",
  },
  {
    name: "publisherName",
    label: "Publisher",
    placeholder: "Enter publisher's name...",
  },
  {
    name: "dateOfNews",
    label: "Date",
    placeholder: "2025-11-09",
    type: "date",
  },
  {
    name: "scoring",
    label: "Score *",
    placeholder: "Rate the article's credibility (1-10)",
    type: "number",
    min: 1,
    max: 10,
  },
  {
    name: "content",
    label: "Content",
    placeholder: "Full article content here...",
    multiline: true,
    rows: 6,
  },
] as const;

const API_URL = import.meta.env.VITE_POST_NEWS_API_URL;
const UPDATE_API = import.meta.env.VITE_UPDATE_NEWS_API_URL;
const DELETE_BASE = import.meta.env.VITE_DELETE_REVIEW_NEWS_API_URL;

const PostForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<FormData>({
    resolver: yupResolver(newsSchema) as Resolver<FormData>,
  });

  const item = location.state?.item as NewsItem | undefined;
  const isNewFromReview = location.state?.isNewFromReview === true;

  const isEditMode = Boolean(item) && !isNewFromReview;

  useEffect(() => {
    if (!item) return;
    fields.forEach((field) => {
      const key = field.name;
      const value = item[key as keyof NewsItem];

      if (value != null && value !== "") {
        if (key === "scoring") {
          const num = Number(value);
          setValue(key, Number.isNaN(num) ? 7 : num);
        } else {
          setValue(key, String(value));
        }
      }
    });

    if (item.content) {
      setValue("content", item.content);
    }

    if (item.imageLink) {
      setValue("imageLink", item.imageLink);
    }
  }, [item, setValue]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const token = localStorage.getItem("authToken");

      if (!token) {
        toast.error("You are not logged in.");
        navigate("/login");
        return;
      }

      const scoring = Math.round(Number(data.scoring));
      if (isNaN(scoring) || scoring < 1 || scoring > 10) {
        toast.error("Score must be a whole number from 1 to 10");
        return;
      }

      const payload = {
        title: data.title,
        summary: data.summary,
        source: data.source,
        category: data.category,
        subCategory: data.subCategory,
        typeOfNews: data.typeOfNews,
        publisherName: data.publisherName,
        dateOfNews: data.dateOfNews,
        scoring,
        content: data.content,
        ...(data.imageLink && { imageLink: data.imageLink }),
      };

      const url = isEditMode ? `${UPDATE_API}/${item!.id}` : API_URL;

      const res = await fetch(url, {
        method: isEditMode ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      let result;
      try {
        result = await res.json();
      } catch {
        result = await res.text();
      }

      if (!res.ok) {
        throw new Error(result.message || result.error || result);
      }

      toast.success(isEditMode ? "Updated!" : "Posted!");
      if (!isEditMode) reset();

      const reviewNewsId = location.state?.reviewNewsId;
      if (reviewNewsId) {
        try {
          await fetch(`${DELETE_BASE}/${encodeURIComponent(reviewNewsId)}`, {
            method: "DELETE",
          });
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Failed to delete news"
          );
        }
      }

      navigate("/news", { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-sky-50 via-indigo-50 to-blue-100 py-20 px-6 relative overflow-hidden">
      <div className="absolute top-10 left-20 w-64 h-64 bg-indigo-400/15 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-20 w-72 h-72 bg-sky-300/20 rounded-full blur-3xl" />

      <Toaster position="top-center" />

      <div className="w-full max-w-5xl">
        <Card
          className="w-full shadow-2xl rounded-3xl border border-slate-200/60"
          sx={{
            background: "linear-gradient(145deg, #f1f5f9, #e2e8f0)",
          }}
        >
          <CardContent className="px-10 py-12">
            <div className="mb-12 text-center relative">
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 900,
                  background:
                    "linear-gradient(90deg, #1e293b 0%, #334155 40%, #0f172a 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  letterSpacing: "0.8px",
                  textTransform: "uppercase",
                  fontSize: "2.2rem",
                }}
              >
                {isEditMode
                  ? "Update the article details"
                  : "Add a new article"}
              </Typography>

              <div
                style={{
                  width: "90px",
                  height: "4px",
                  background:
                    "linear-gradient(to right, #6366f1, #8b5cf6, #a78bfa)",
                  borderRadius: "9999px",
                  margin: "8px auto 0",
                }}
              />

              {isNewFromReview && (
                <Box sx={{ mt: 3, mb: 2, textAlign: "center" }}>
                  <Chip
                    label="AI Ready - Just Review & Post"
                    color="success"
                    size="medium"
                    sx={{
                      fontWeight: 600,
                      background: "linear-gradient(90deg, #10b981, #059669)",
                      color: "white",
                    }}
                  />
                </Box>
              )}

              <Typography
                variant="body2"
                sx={{
                  color: "#475569",
                  mt: 2,
                  fontWeight: 500,
                  fontSize: "1rem",
                  letterSpacing: "0.3px",
                }}
              >
                {isEditMode
                  ? "Update the article details"
                  : "Add a new article to your news collection"}
              </Typography>
            </div>

            <Divider sx={{ mb: 5, borderColor: "#cbd5e1" }} />

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              {fields.map((field) => {
                const isMultiline = field.multiline === true;
                const isNumber = field.type === "number";

                return (
                  <div
                    key={field.name}
                    className={`flex flex-col gap-1 ${
                      isMultiline ? "sm:col-span-2" : ""
                    }`}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#1e293b",
                        fontWeight: 600,
                        mb: "4px",
                      }}
                    >
                      {field.label}
                    </Typography>

                    <TextField
                      type={field.type || "text"}
                      placeholder={field.placeholder}
                      multiline={isMultiline}
                      rows={isMultiline ? field.rows : undefined}
                      fullWidth
                      variant="outlined"
                      error={!!errors[field.name]}
                      helperText={errors[field.name]?.message}
                      inputProps={
                        isNumber
                          ? {
                              min: field.min,
                              max: field.max,
                              step: 1,
                              inputMode: "numeric",
                              pattern: "[0-9]*",
                            }
                          : undefined
                      }
                      {...register(field.name as keyof FormData)}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "12px",
                          backgroundColor: "#f8fafc",
                          color: "#0f172a",
                          transition: "all 0.3s ease",
                          "& fieldset": {
                            borderColor: "#cbd5e1",
                          },
                          "&:hover fieldset": { borderColor: "#818cf8" },
                          "&.Mui-focused fieldset": {
                            borderColor: "#6366f1",
                            boxShadow: "0 0 10px rgba(99,102,241,0.25)",
                          },
                        },
                        "& input::placeholder, & textarea::placeholder": {
                          color: "#94a3b8",
                        },
                      }}
                    />
                  </div>
                );
              })}

              <div className="sm:col-span-2 mt-10 flex flex-col items-start gap-4">
                <div>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    sx={{
                      py: 1.4,
                      px: 4,
                      fontSize: "1rem",
                      fontWeight: 700,
                      borderRadius: "12px",
                      background:
                        "linear-gradient(to right, #475569, #64748b, #94a3b8)",
                      boxShadow: "0 6px 16px rgba(71,85,105,0.25)",
                      "&:hover": {
                        background:
                          "linear-gradient(to right, #334155, #475569, #64748b)",
                        boxShadow: "0 8px 22px rgba(71,85,105,0.35)",
                      },
                      textTransform: "none",
                      color: "#f8fafc",
                    }}
                    startIcon={
                      isSubmitting ? <CircularProgress size={18} /> : undefined
                    }
                  >
                    {isSubmitting
                      ? isEditMode
                        ? "Updating..."
                        : "Posting..."
                      : isEditMode
                      ? "Update News"
                      : "Post News"}
                  </Button>
                </div>

                <Box
                  component="span"
                  onClick={() => navigate("/news")}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    color: "#475569",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    mt: 1,
                    transition: "all 0.3s ease",
                    "&:hover": {
                      color: "#1e293b",
                      transform: "translateX(4px)",
                    },
                  }}
                >
                  View All News
                  <FiArrowRight
                    size={18}
                    style={{
                      transition: "transform 0.3s ease",
                    }}
                  />
                </Box>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PostForm;
