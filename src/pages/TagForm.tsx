import React from "react";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { tagSchema } from "../utils/validationSchema";
import { useNavigate } from "react-router-dom";
import type { TagData } from "../types/tag";
import {
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Box,
  Divider,
  CircularProgress,
} from "@mui/material";
import { MdLabel } from "react-icons/md";
import toast, { Toaster } from "react-hot-toast";
import axiosInstance from "../utils/axiosConfig";
import * as yup from "yup";
import type { AxiosError } from "axios";

type FormData = yup.InferType<typeof tagSchema>;

const CREATE_TAG_API = import.meta.env.VITE_CREATE_TAG_API_URL;

const TagForm: React.FC = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(tagSchema) as Resolver<FormData>,
    defaultValues: {
      name: "",
      description: "",
      isActive: true,
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const payload: TagData = {
        name: data.name,
        description: data.description,
        isActive: true, // Always set to true
      };

      await axiosInstance.post(CREATE_TAG_API, payload);

      toast.success("Tag created successfully!");
      reset();

      // Navigate back after a short delay
      setTimeout(() => {
        navigate(-1);
      }, 1500);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      const errorMessage =
        axiosError.response?.data?.message || "Failed to create tag";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-linear-to-br from-sky-50 via-indigo-50 to-blue-100 py-20 px-6 relative overflow-hidden">
      <div className="absolute top-10 left-20 w-64 h-64 bg-indigo-400/15 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-20 w-72 h-72 bg-sky-300/20 rounded-full blur-3xl" />

      <Toaster position="top-center" />

      <div className="w-full max-w-3xl">
        <Card
          className="w-full shadow-2xl rounded-3xl border border-slate-200/60"
          sx={{
            background: "linear-gradient(145deg, #f1f5f9, #e2e8f0)",
          }}
        >
          <CardContent className="px-10 py-12">
            <div className="mb-8 text-center relative">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "16px",
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 8px 24px rgba(102, 126, 234, 0.4)",
                  }}
                >
                  <MdLabel style={{ fontSize: "32px", color: "white" }} />
                </Box>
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
                    fontSize: "2rem",
                  }}
                >
                  Create New Tag
                </Typography>
              </Box>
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
              <Typography
                variant="body2"
                sx={{
                  color: "#475569",
                  mt: 2,
                  fontWeight: 500,
                  fontSize: "0.95rem",
                }}
              >
                Add a new tag to categorize your news articles
              </Typography>
            </div>

            <Divider sx={{ mb: 5, borderColor: "#cbd5e1" }} />

            <form onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {/* Name Field */}
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#1e293b",
                      fontWeight: 600,
                      mb: "8px",
                    }}
                  >
                    Tag Name *
                  </Typography>
                  <TextField
                    {...register("name")}
                    placeholder="e.g., Digital Marketing, Technology, AI"
                    fullWidth
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    variant="outlined"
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
                      "& input::placeholder": {
                        color: "#94a3b8",
                      },
                    }}
                  />
                </Box>

                {/* Description Field */}
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#1e293b",
                      fontWeight: 600,
                      mb: "8px",
                    }}
                  >
                    Description *
                  </Typography>
                  <TextField
                    {...register("description")}
                    placeholder="Describe what this tag represents..."
                    fullWidth
                    multiline
                    rows={4}
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                    variant="outlined"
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
                      "& textarea::placeholder": {
                        color: "#94a3b8",
                      },
                    }}
                  />
                </Box>

                {/* Action Buttons */}
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    justifyContent: "flex-end",
                    mt: 3,
                  }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => navigate(-1)}
                    disabled={isSubmitting}
                    sx={{
                      py: 1.4,
                      px: 4,
                      fontSize: "0.95rem",
                      fontWeight: 600,
                      borderRadius: "12px",
                      borderColor: "#cbd5e1",
                      color: "#475569",
                      textTransform: "none",
                      "&:hover": {
                        borderColor: "#94a3b8",
                        backgroundColor: "#f1f5f9",
                      },
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    sx={{
                      py: 1.4,
                      px: 4,
                      fontSize: "0.95rem",
                      fontWeight: 700,
                      borderRadius: "12px",
                      background: "linear-gradient(to right, #667eea, #764ba2)",
                      boxShadow: "0 6px 16px rgba(102, 126, 234, 0.4)",
                      "&:hover": {
                        background:
                          "linear-gradient(to right, #5568d3, #6a4193)",
                        boxShadow: "0 8px 22px rgba(102, 126, 234, 0.5)",
                      },
                      textTransform: "none",
                      color: "#ffffff",
                    }}
                    startIcon={
                      isSubmitting ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <MdLabel />
                      )
                    }
                  >
                    {isSubmitting ? "Creating..." : "Create Tag"}
                  </Button>
                </Box>
              </Box>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TagForm;
