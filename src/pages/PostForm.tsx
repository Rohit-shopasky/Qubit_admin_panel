import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import type { NewsData } from "../types/form";
import { yupResolver } from "@hookform/resolvers/yup";
import { newsSchema } from "../utils/validationSchema";
import {
  TextField,
  Button,
  CircularProgress,
  Card,
  CardContent,
  Typography,
} from "@mui/material";
import { ArrowRight, Notes } from "@mui/icons-material";
import toast, { Toaster } from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { postNewsThunk } from "../features/news/newsSlice";

const PostForm = () => {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsData>({
    resolver: yupResolver(newsSchema),
  });

  const onSubmit: SubmitHandler<NewsData> = async (data) => {
    try {
      await dispatch(postNewsThunk({ news: data, token: token! })).unwrap();
      toast.success("News posted successfully!");
      reset();
    } catch (error: unknown) {
      console.error("Post news error:", error);
      toast.error("Failed to post news. Please try again.");
    }
  };

  const fields = [
    {
      name: "title",
      label: "Title",
      placeholder: "Enter title",
      ariaLabel: "News title",
    },
    {
      name: "summary",
      label: "Summary",
      placeholder: "Enter summary",
      multiline: true,
      rows: 4,
      ariaLabel: "News summary",
    },
    {
      name: "source",
      label: "Source",
      placeholder: "Enter source",
      ariaLabel: "News source",
    },
    {
      name: "imageLink",
      label: "Image Link",
      placeholder: "Enter image URL",
      ariaLabel: "Image URL",
    },
    {
      name: "category",
      label: "Category",
      placeholder: "Enter news category",
      ariaLabel: "News category",
    },
    {
      name: "subCategory",
      label: "Sub-Category",
      placeholder: "Enter news sub-category",
      ariaLabel: "News sub-category",
    },
    {
      name: "typeOfNews",
      label: "Type of News",
      placeholder: "Enter type of news",
      ariaLabel: "Type of news",
    },
    {
      name: "publisherName",
      label: "Publisher Name",
      placeholder: "Enter publisher name",
      ariaLabel: "Publisher name",
    },
    {
      name: "dateOfNews",
      label: "Date",
      type: "date",
      ariaLabel: "Date of news",
    },
    {
      name: "scoring",
      label: "Scoring",
      type: "number",
      min: 1,
      max: 10,
      placeholder: "1 to 10",
      ariaLabel: "News scoring",
    },
    {
      name: "srNo",
      label: "Sr. No",
      type: "number",
      ariaLabel: "Serial number",
    },
  ];

  return (
    <div className="flex justify-center min-h-screen py-14 bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200">
      <Toaster position="top-center" />
      <Card className="w-full max-w-4xl backdrop-blur-xl bg-white/80 shadow-2xl rounded-[28px]">
        <CardContent className="px-10 py-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-blue-600 text-white text-xl font-bold rounded-xl w-12 h-12 flex items-center justify-center shadow-lg">
              📰
            </div>
            <div>
              <h1 className="font-bold text-3xl tracking-tight text-gray-900">
                Post News
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Add a new article to your news dashboard
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 sm:grid-cols-2 gap-7"
          >
            {fields.map((field) => (
              <div
                key={field.name}
                className={`flex flex-col gap-1 ${
                  field.name === "summary" ? "sm:col-span-2" : ""
                }`}
              >
                <Typography
                  variant="body2"
                  className="text-gray-800 font-medium"
                >
                  {field.label}
                </Typography>

                <TextField
                  aria-label={field.ariaLabel}
                  placeholder={field.placeholder}
                  type={field.type || "text"}
                  multiline={!!field.multiline}
                  rows={field.rows}
                  fullWidth
                  variant="outlined"
                  error={!!errors[field.name as keyof NewsData]}
                  helperText={errors[field.name as keyof NewsData]?.message}
                  inputProps={{
                    min: field.min,
                    max: field.max,
                  }}
                  {...register(field.name as keyof NewsData)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "#ffffff",
                      borderRadius: "12px",
                      transition: "0.2s",
                      "&:hover fieldset": {
                        borderColor: "#2563eb",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "#7c3aed",
                        boxShadow: "0 0 6px rgba(124, 58, 237, 0.4)",
                      },
                    },
                  }}
                />
              </div>
            ))}

            <div className="sm:col-span-2 mt-3 flex flex-col gap-3 items-start">
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{
                  py: 1.2,
                  px: 3,
                  fontSize: "0.925rem",
                  fontWeight: 600,
                  borderRadius: "10px",
                  background: "linear-gradient(to right, #5E50EE, #7A5FFF)",
                  "&:hover": { filter: "brightness(1.1)" },
                  width: { xs: "100%", sm: "auto" },
                  minWidth: "auto",
                }}
                startIcon={
                  isSubmitting ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : undefined
                }
              >
                {isSubmitting ? "Posting..." : "Post News"}
              </Button>

              <Link
                to="/news"
                className="group inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-all duration-200"
              >
                <Notes
                  sx={{
                    fontSize: "18px",
                    opacity: 0.8,
                    transition: "all 0.2s ease",
                    ".group:hover &": {
                      opacity: 1,
                      transform: "scale(1.1)",
                    },
                  }}
                />

                <span className="underline underline-offset-4 decoration-blue-300 group-hover:decoration-blue-500">
                  View All News
                </span>

                <ArrowRight
                  sx={{
                    fontSize: "16px",
                    opacity: 0,
                    transform: "translateX(-8px)",
                    transition: "all 0.3s ease",
                    ".group:hover &": {
                      opacity: 1,
                      transform: "translateX(0)",
                    },
                  }}
                />
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PostForm;
