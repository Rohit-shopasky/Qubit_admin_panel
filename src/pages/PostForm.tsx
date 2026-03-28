import React, { useEffect, useState, useMemo } from "react";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { newsSchema } from "../utils/validationSchema";
import { useNavigate, useLocation } from "react-router-dom";
import type { NewsItem, Category, Tag } from "../types/news";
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
  MenuItem,
  Select,
  FormControl,
  FormHelperText,
  OutlinedInput,
} from "@mui/material";
import { FiArrowRight } from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";
import axiosInstance from "../utils/axiosConfig";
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
  {
    name: "source",
    label: "Source URL",
    placeholder: "https://example.com/original-article",
    type: "url",
  },
  {
    name: "imageLink",
    label: "Image URL",
    placeholder: "https://example.com/image.jpg",
    type: "url",
  },
  {
    name: "typeOfNews",
    label: "Type",
    placeholder: "e.g. Breaking News, Article, Blog, Trending",
  },
  {
    name: "publisherName",
    label: "Publisher",
    placeholder: "Enter publisher's name...",
  },
  {
    name: "dateOfNews",
    label: "Date",
    placeholder: "2026-01-04",
    type: "date",
  },
  {
    name: "scoring",
    label: "Score",
    placeholder: "Rate the article's credibility (1-100)",
    type: "number",
    min: 1,
    max: 100,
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
const CATEGORIES_API = import.meta.env.VITE_GET_CATEGORIES_API_URL;
const REJECT_API = import.meta.env.VITE_REJECT_NEWS_API_URL;
const APPROVE_URL = import.meta.env.VITE_APPROVE_NEWS_API_URL;
const TAGS_API = import.meta.env.VITE_GET_TAGS_API_URL;

const PostForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loadingTags, setLoadingTags] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [aiEnhanced, setAiEnhanced] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(newsSchema) as Resolver<FormData>,
  });

  // Handle form reset including selectedTags
  const handleFormReset = () => {
    reset();
    setSelectedTags([]);
  };

  const item = location.state?.item as NewsItem | undefined;
  const needsAiEnhancement = location.state?.needsAiEnhancement === true;
  const fromReviewNews = location.state?.fromReviewNews === true;

  const isEditMode = Boolean(item) && !needsAiEnhancement;

  const categoryId = watch("categoryId");

  // Fetch categories with subcategories on mount with retry logic
  useEffect(() => {
    const fetchCategories = async (retryCount = 0) => {
      setLoadingCategories(true);
      try {
        const response = await axiosInstance.get(CATEGORIES_API);
        const categoriesData = response.data?.data || response.data || [];
        setCategories(categoriesData);
        setLoadingCategories(false);
      } catch {
        // Retry logic - retry up to 2 times
        if (retryCount < 2) {
          setTimeout(
            () => {
              fetchCategories(retryCount + 1);
            },
            1000 * (retryCount + 1),
          ); // Exponential backoff: 1s, 2s
        } else {
          // Only show error after all retries failed
          toast.error("Failed to load categories. Please refresh the page.");
          setLoadingCategories(false);
          setCategories([]); // Set empty array so form still works
        }
      }
    };
    fetchCategories();
  }, []);

  // Fetch tags on mount with retry logic
  useEffect(() => {
    const fetchTags = async (retryCount = 0) => {
      setLoadingTags(true);
      try {
        const response = await axiosInstance.get(TAGS_API, {
          timeout: 10000, // 10 second timeout
        });
        const tagsData = response.data || [];

        // Handle different response structures
        const dataArray = Array.isArray(tagsData)
          ? tagsData
          : tagsData.data || tagsData.tags || [];

        // Filter only active tags
        const activeTags = dataArray.filter((tag: Tag) => tag.isActive);
        setTags(activeTags);
        setLoadingTags(false);
      } catch {
        // Retry logic - retry up to 2 times
        if (retryCount < 2) {
          setTimeout(
            () => {
              fetchTags(retryCount + 1);
            },
            1000 * (retryCount + 1),
          ); // Exponential backoff: 1s, 2s
        } else {
          // Only show error after all retries failed
          toast.error("Failed to load tags. Refresh the page.");
          setLoadingTags(false);
          setTags([]); // Set empty array so form still works
        }
      }
    };
    fetchTags();
  }, []);

  // AI Enhancement Effect - runs when component loads with needsAiEnhancement flag
  useEffect(() => {
    const enhanceWithAi = async () => {
      if (
        !needsAiEnhancement ||
        !location.state?.reviewNewsId ||
        aiProcessing ||
        aiEnhanced // Don't run again if already enhanced
      ) {
        return;
      }

      setAiProcessing(true);

      try {
        toast.loading("Processing with AI...", {
          id: "ai-enhance",
          duration: Infinity,
        });

        // const approveResponse = await axiosInstance.post(
        //   `${APPROVE_URL}/${reviewNewsId}`,
        // );

        // const aiData = approveResponse.data?.data || approveResponse.data;
        const aiData = location.state?.item;

        // Update form with AI-enhanced data
        if (aiData.title) setValue("title", aiData.title);
        if (aiData.summary) setValue("summary", aiData.summary);
        if (aiData.content) {
          setValue("content", aiData.content);
        }
        if (aiData.imageLink) setValue("imageLink", aiData.imageLink);
        if (aiData.source) setValue("source", aiData.source);
        if (aiData.dateOfNews) {
          const dateStr = aiData.dateOfNews.split("T")[0];
          setValue("dateOfNews", dateStr);
        }
        if (aiData.publisherName) {
          setValue("publisherName", aiData.publisherName);
        }
        if (aiData.category) setValue("typeOfNews", aiData.category);

        setAiEnhanced(true);
        toast.success("AI processing complete!", {
          id: "ai-enhance",
          duration: 2000,
        });
      } catch (error) {
        console.error("AI enhancement failed:", error);
        toast.error("Failed to enhance with AI. Using original data.", {
          id: "ai-enhance",
          duration: 3000,
        });
        setAiEnhanced(false);
      } finally {
        setAiProcessing(false);
      }
    };

    enhanceWithAi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsAiEnhancement, location.state?.reviewNewsId]);

  // Memoize filtered subcategories for better performance
  const filteredSubCategories = useMemo(() => {
    if (!categoryId) return [];
    const selectedCategory = categories.find(
      (cat) => cat.categoryId === categoryId,
    );
    return selectedCategory?.subCategories || [];
  }, [categoryId, categories]);

  useEffect(() => {
    if (!item || !isEditMode) return;

    // Set categoryId and subCategoryId
    if (item.categoryId) {
      setValue("categoryId", item.categoryId);
    }
    if (item.subCategoryId) {
      setValue("subCategoryId", item.subCategoryId);
    }

    // Set title
    if (item.title) {
      setValue("title", item.title);
    }

    // Set summary
    if (item.summary) {
      setValue("summary", item.summary);
    }

    // Set source
    if (item.source) {
      setValue("source", item.source);
    }

    // Set imageLink
    if (item.imageLink) {
      setValue("imageLink", item.imageLink);
    }

    // Set typeOfNews
    if (item.typeOfNews) {
      setValue("typeOfNews", item.typeOfNews);
    }

    // Set publisherName
    if (item.publisherName) {
      setValue("publisherName", item.publisherName);
    }

    // Set dateOfNews
    if (item.dateOfNews) {
      // Convert ISO date to YYYY-MM-DD format for date input
      const dateStr = item.dateOfNews.split("T")[0];
      setValue("dateOfNews", dateStr);
    }

    // Set scoring
    if (item.scoring != null) {
      const num = Number(item.scoring);
      setValue("scoring", Number.isNaN(num) ? 1 : num);
    }

    // Set content
    if (item.content) {
      setValue("content", item.content);
    }

    // Set tags as comma-separated string
    if (item.tags && Array.isArray(item.tags)) {
      setValue("tags", item.tags.join(", "));
      setSelectedTags(item.tags);
    }
  }, [item, isEditMode, setValue]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const reviewNewsId = location.state?.reviewNewsId;

      // Validate that at least one tag is selected
      if (selectedTags.length === 0) {
        toast.error("Please select at least one tag");
        return;
      }
      const tagsArray = selectedTags;

      // Validate and format date
      let formattedDate: string;
      try {
        const dateObj = new Date(data.dateOfNews);
        if (isNaN(dateObj.getTime())) {
          throw new Error("Invalid date");
        }
        formattedDate = dateObj.toISOString();
      } catch {
        toast.error("Invalid date format");
        return;
      }

      const payload = {
        content: data.content,
        source: data.source,
        language: "en",
        categoryId: Number(data.categoryId),
        subCategoryId: Number(data.subCategoryId),
        typeOfNews: data.typeOfNews,
        scoring: data.scoring,
        isPublished: true,
        title: data.title,
        summary: data.summary,
        imageLink: data.imageLink || null,
        dateOfNews: formattedDate,
        publisherName: data.publisherName?.trim() || null,
        tags: tagsArray,
      };

      const url = isEditMode ? `${UPDATE_API}/${item!.newsId}` : API_URL;

      await axiosInstance({
        method: isEditMode ? "PUT" : "POST",
        url,
        data: payload,
      });

      // call approve API when posting approved pending news
      if (reviewNewsId && !isEditMode) {
        await axiosInstance.post(`${APPROVE_URL}/${reviewNewsId}`);
      }

      toast.success(isEditMode ? "Updated!" : "Posted!");

      // Delete the pending news after successful posting (only if it came from review)
      if (reviewNewsId && !isEditMode) {
        try {
          await axiosInstance.delete(`${REJECT_API}/${reviewNewsId}`);
        } catch {
          // Silent fail - main action (posting) was successful
        }
      }

      if (!isEditMode) handleFormReset();

      // Navigate back to the appropriate page based on where the user came from
      if (fromReviewNews) {
        navigate("/review-news", { replace: true });
      } else {
        navigate("/news", { replace: true });
      }
    } catch (err) {
      const error = err as import("axios").AxiosError<{ message?: string }>;
      const msg =
        error.response?.data?.message || "Operation failed. Please try again.";
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-linear-to-br from-sky-50 via-indigo-50 to-blue-100 py-20 px-6 relative overflow-hidden">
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
              {aiEnhanced && (
                <Box sx={{ mt: 3, mb: 2, textAlign: "center" }}>
                  <Chip
                    label="✨ AI-Enhanced Content"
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
              {/* Title Field */}
              <div className="sm:col-span-2 flex flex-col gap-1">
                <Typography
                  variant="body2"
                  sx={{
                    color: "#1e293b",
                    fontWeight: 600,
                    mb: "4px",
                  }}
                >
                  Title
                </Typography>
                <TextField
                  placeholder="Enter title"
                  fullWidth
                  variant="outlined"
                  error={!!errors.title}
                  helperText={errors.title?.message}
                  {...register("title")}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      caretColor: "#0f172a",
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
                    "& input::placeholder": {
                      color: "#94a3b8",
                    },
                  }}
                />
              </div>

              {/* Summary Field */}
              <div className="sm:col-span-2 flex flex-col gap-1">
                <Typography
                  variant="body2"
                  sx={{
                    color: "#1e293b",
                    fontWeight: 600,
                    mb: "4px",
                  }}
                >
                  Summary
                </Typography>
                <TextField
                  placeholder="Write a short summary"
                  multiline
                  rows={3}
                  fullWidth
                  variant="outlined"
                  error={!!errors.summary}
                  helperText={errors.summary?.message}
                  {...register("summary")}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      caretColor: "#0f172a",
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
                    "& textarea::placeholder": {
                      color: "#94a3b8",
                    },
                  }}
                />
              </div>

              {/* Category Dropdown */}
              <div className="flex flex-col gap-1">
                <Typography
                  variant="body2"
                  sx={{
                    color: "#1e293b",
                    fontWeight: 600,
                    mb: "4px",
                  }}
                >
                  Category
                </Typography>
                <FormControl
                  fullWidth
                  error={!!errors.categoryId}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      "& fieldset": { borderColor: "#cbd5e1" },
                      "&:hover fieldset": { borderColor: "#818cf8" },
                      "&.Mui-focused fieldset": {
                        borderColor: "#6366f1",
                        boxShadow: "0 0 10px rgba(99,102,241,0.25)",
                      },
                    },
                  }}
                >
                  <Select
                    value={categoryId || ""}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      setValue("categoryId", value, { shouldValidate: true });
                      setValue("subCategoryId", 0); // Reset subcategory
                    }}
                    displayEmpty
                    disabled={loadingCategories}
                  >
                    <MenuItem value="" disabled>
                      {loadingCategories ? "Loading..." : "Select Category"}
                    </MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat.categoryId} value={cat.categoryId}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.categoryId && (
                    <FormHelperText>{errors.categoryId.message}</FormHelperText>
                  )}
                </FormControl>
              </div>

              {/* Sub-Category Dropdown */}
              <div className="flex flex-col gap-1">
                <Typography
                  variant="body2"
                  sx={{
                    color: "#1e293b",
                    fontWeight: 600,
                    mb: "4px",
                  }}
                >
                  Sub-Category
                </Typography>
                <FormControl
                  fullWidth
                  error={!!errors.subCategoryId}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      "& fieldset": { borderColor: "#cbd5e1" },
                      "&:hover fieldset": { borderColor: "#818cf8" },
                      "&.Mui-focused fieldset": {
                        borderColor: "#6366f1",
                        boxShadow: "0 0 10px rgba(99,102,241,0.25)",
                      },
                    },
                  }}
                >
                  <Select
                    value={watch("subCategoryId") || ""}
                    onChange={(e) =>
                      setValue("subCategoryId", Number(e.target.value), {
                        shouldValidate: true,
                      })
                    }
                    displayEmpty
                    disabled={!categoryId || filteredSubCategories.length === 0}
                  >
                    <MenuItem value="" disabled>
                      {!categoryId
                        ? "Select category first"
                        : filteredSubCategories.length === 0
                          ? "No subcategories available"
                          : "Select Sub-Category"}
                    </MenuItem>
                    {filteredSubCategories.map((subCat) => (
                      <MenuItem
                        key={subCat.subCategoryId}
                        value={subCat.subCategoryId}
                      >
                        {subCat.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.subCategoryId && (
                    <FormHelperText>
                      {errors.subCategoryId.message}
                    </FormHelperText>
                  )}
                </FormControl>
              </div>

              {fields
                .filter(
                  (field) => field.name !== "title" && field.name !== "summary",
                )
                .map((field) => {
                  const isMultiline = field.multiline === true;
                  // const isNumber = field.type === "number";
                  const isNumber = field.name === "scoring";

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
                        // {...register(field.name as keyof FormData, {
                        //   valueAsNumber: isNumber,
                        // })}
                        {...register(field.name as keyof FormData)}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "12px",
                            backgroundColor: "#f8fafc",
                            color: "#0f172a",
                            caretColor: "#0f172a",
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

              {/* Tags Field - Multi-Select */}
              <div className="sm:col-span-2 flex flex-col gap-1">
                <Typography
                  variant="body2"
                  sx={{
                    color: "#1e293b",
                    fontWeight: 600,
                    mb: "4px",
                  }}
                >
                  Tags *
                </Typography>
                <FormControl
                  fullWidth
                  error={!!errors.tags}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      "& fieldset": { borderColor: "#cbd5e1" },
                      "&:hover fieldset": { borderColor: "#818cf8" },
                      "&.Mui-focused fieldset": {
                        borderColor: "#6366f1",
                        boxShadow: "0 0 10px rgba(99,102,241,0.25)",
                      },
                    },
                  }}
                >
                  <Select
                    multiple
                    value={selectedTags}
                    onChange={(e) => {
                      const value = e.target.value;
                      const newTags =
                        typeof value === "string"
                          ? value.split(",")
                          : (value as string[]);
                      setSelectedTags(newTags);
                      setValue("tags", newTags.join(", "), {
                        shouldValidate: true,
                      });
                    }}
                    input={<OutlinedInput />}
                    renderValue={(selected) => (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip
                            key={value}
                            label={value}
                            size="small"
                            sx={{
                              backgroundColor: "#e0e7ff",
                              color: "#4338ca",
                              fontWeight: 500,
                            }}
                          />
                        ))}
                      </Box>
                    )}
                    disabled={loadingTags}
                    displayEmpty
                  >
                    <MenuItem value="" disabled>
                      {loadingTags ? "Loading tags..." : "Select tags"}
                    </MenuItem>
                    {tags.map((tag) => (
                      <MenuItem
                        key={tag.tagId}
                        value={tag.name}
                        sx={{
                          backgroundColor: selectedTags.includes(tag.name)
                            ? "#e0e7ff"
                            : "transparent",
                        }}
                      >
                        {tag.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.tags ? (
                    <FormHelperText error>{errors.tags.message}</FormHelperText>
                  ) : (
                    <FormHelperText sx={{ color: "#64748b" }}>
                      {loadingTags
                        ? "Loading available tags..."
                        : "Select applicable tags"}
                    </FormHelperText>
                  )}
                </FormControl>
              </div>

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
