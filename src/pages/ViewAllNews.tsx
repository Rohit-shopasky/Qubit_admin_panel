import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  IconButton,
  Tooltip,
  InputBase,
  Button,
  Chip,
  Box,
  Skeleton,
  Fade,
  Zoom,
  alpha,
} from "@mui/material";
import {
  Edit,
  Refresh,
  Search,
  Newspaper,
  Link as LinkIcon,
  Image as ImageIcon,
  TrendingUp,
} from "@mui/icons-material";
import toast, { Toaster } from "react-hot-toast";
import { Link } from "react-router-dom";
import type { NewsItem } from "../types/news";
import axiosInstance from "../utils/axiosConfig";
import axios from "axios";

const API_URL = import.meta.env.VITE_GET_POSTED_NEWS_API_URL;
const DELETE_API = import.meta.env.VITE_DELETE_NEWS_API_URL;

const ViewAllNews: React.FC = () => {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const itemsPerPage = 10;

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axiosInstance.get(API_URL, {
        params: {
          page: 1,
          limit: 100,
          sortBy: "createdAt",
          sortOrder: "desc",
        },
      });
      const items: NewsItem[] = Array.isArray(data.news) ? data.news : [];
      setNewsItems(items);
      toast.success(`Loaded ${items.length} articles`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          (error.response?.status === 401
            ? "Session expired"
            : "Failed to load news");
        toast.error(message);
      } else {
        toast.error("Network error - check your connection");
      }
      setError("Failed to load news");
      setNewsItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (newsId: string) => {
    if (!confirm("Are you sure you want to delete this news item?")) return;

    try {
      await axiosInstance.delete(`${DELETE_API}/${newsId}`);
      toast.success("News deleted successfully");
      setNewsItems((prev) => prev.filter((n) => n.newsId !== newsId));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error("Session expired");
      } else {
        toast.error("Delete failed");
      }
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchNews();
    } finally {
      setTimeout(() => setRefreshing(false), 600);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filteredNews = useMemo(() => {
    const s = searchTerm.toLowerCase();
    return newsItems.filter(
      (i) =>
        i.title?.toLowerCase().includes(s) ||
        i.summary?.toLowerCase().includes(s) ||
        i.category?.name?.toLowerCase().includes(s) ||
        i.subCategory?.name?.toLowerCase().includes(s) ||
        i.publisherName?.toLowerCase().includes(s) ||
        i.newsId?.toLowerCase().includes(s) ||
        i.tags?.some((tag) => tag.toLowerCase().includes(s))
    );
  }, [newsItems, searchTerm]);

  const paginatedNews = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredNews.slice(start, start + itemsPerPage);
  }, [filteredNews, page]);

  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);

  const LoadingRow = () => (
    <TableRow>
      {Array(12)
        .fill(0)
        .map((_, i) => (
          <TableCell key={i}>
            <Skeleton variant="text" width="80%" height={32} />
          </TableCell>
        ))}
    </TableRow>
  );

  const DarkTableHead = () => (
    <TableHead>
      <TableRow
        sx={{
          background: "linear-gradient(135deg, #1e293b 0%, #4c1d95 100%)",
          position: "sticky",
          top: 0,
          zIndex: 10,
          "& th": {
            backgroundColor: "transparent !important",
            color: "#ffffff",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            fontSize: "0.75rem",
            py: 2,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          },
        }}
      >
        {[
          "Title",
          "Summary",
          "Tags",
          "Source",
          "Image",
          "Category",
          "Sub-Category",
          "Type",
          "Publisher",
          "Date",
          "Score",
          "Actions",
        ].map((h) => (
          <TableCell key={h}>{h}</TableCell>
        ))}
      </TableRow>
    </TableHead>
  );

  if (loading && !refreshing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-7xl bg-white shadow-2xl rounded-3xl overflow-hidden">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-8">
              <Skeleton variant="circular" width={56} height={56} />
              <div>
                <Skeleton variant="text" width={200} height={40} />
                <Skeleton variant="text" width={300} height={24} />
              </div>
            </div>
            <TableContainer
              component={Paper}
              elevation={0}
              className="rounded-2xl"
            >
              <Table stickyHeader>
                <DarkTableHead />
                <TableBody>
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <LoadingRow key={i} />
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <Zoom in>
          <Card className="max-w-lg w-full bg-white shadow-2xl rounded-3xl p-8 text-center border border-red-100">
            <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-10 h-10 text-red-600 rotate-180" />
            </div>
            <Typography variant="h5" className="font-bold text-gray-800 mb-2">
              Connection Failed
            </Typography>
            <Typography
              variant="body2"
              className="text-gray-600 mb-6 break-all"
            >
              {error}
            </Typography>
            <Button
              variant="contained"
              onClick={handleRefresh}
              startIcon={<Refresh />}
              size="large"
              sx={{
                borderRadius: "16px",
                textTransform: "none",
                fontWeight: 600,
                px: 4,
                background: "linear-gradient(to right, #ef4444, #dc2626)",
                boxShadow: "0 8px 20px rgba(239, 68, 68, 0.3)",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 12px 24px rgba(239, 68, 68, 0.4)",
                },
              }}
            >
              Try Again
            </Button>
          </Card>
        </Zoom>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-indigo-50 to-purple-50 py-8 px-4 md:px-6 lg:px-8">
      <Toaster position="top-center" />
      <Fade in timeout={600}>
        <Card className="max-w-7xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden">
          <CardContent className="p-6 md:p-8 lg:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-linear-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-xl transform hover:scale-110 transition-transform duration-300">
                  <Newspaper className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold bg-linear-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    News Dashboard
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    {filteredNews.length} articles • Page {page} of{" "}
                    {totalPages || 1}
                  </p>
                </div>
              </div>

              <Button
                variant="contained"
                startIcon={
                  <Refresh className={refreshing ? "animate-spin" : ""} />
                }
                onClick={handleRefresh}
                disabled={refreshing}
                sx={{
                  borderRadius: "16px",
                  textTransform: "none",
                  fontWeight: 600,
                  px: 4,
                  py: 1.5,
                  background: "linear-gradient(to right, #0f172a, #312e81)",
                  boxShadow: "0 8px 20px rgba(99, 102, 241, 0.3)",
                  color: refreshing ? "white !important" : "#f1f5f9 !important",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 12px 28px rgba(99, 102, 241, 0.4)",
                  },
                  transition: "all 0.3s ease",
                }}
              >
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
            </div>

            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6 group-focus-within:text-indigo-600 transition-colors" />
              <InputBase
                placeholder="Search titles, summaries, categories, publishers, id..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-12 pr-5 py-4 bg-gray-50 rounded-2xl border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-300 font-medium text-gray-800 placeholder-gray-500"
                sx={{
                  "& .MuiInputBase-input": {
                    "&::placeholder": { opacity: 0.7, fontWeight: 500 },
                  },
                }}
              />
              {searchTerm && (
                <IconButton
                  onClick={() => {
                    setSearchTerm("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </IconButton>
              )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
              <TableContainer
                component={Paper}
                elevation={0}
                className="max-h-[600px] overflow-auto"
              >
                <Table stickyHeader>
                  <DarkTableHead />
                  <TableBody>
                    {paginatedNews.map((n, idx) => (
                      <Fade
                        in
                        key={n.id}
                        timeout={300}
                        style={{ transitionDelay: `${idx * 50}ms` }}
                      >
                        <TableRow
                          className="hover:bg-gray-50 transition-all duration-300 border-b border-gray-100"
                          sx={{
                            "&:last-child td, &:last-child th": { border: 0 },
                          }}
                        >
                          <TableCell className="font-medium text-gray-900 max-w-xs truncate">
                            <Tooltip title={n.title} placement="top">
                              <span>{n.title}</span>
                            </Tooltip>
                          </TableCell>
                          <TableCell className="text-gray-600 max-w-xs truncate">
                            {n.summary || "—"}
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                gap: 0.5,
                                flexWrap: "wrap",
                                maxWidth: 150,
                              }}
                            >
                              {n.tags && n.tags.length > 0
                                ? n.tags.map((tag, i) => (
                                    <Chip
                                      key={i}
                                      label={tag}
                                      size="small"
                                      sx={{
                                        backgroundColor: alpha("#10b981", 0.15),
                                        color: "#065f46",
                                        fontWeight: 500,
                                        fontSize: "0.7rem",
                                      }}
                                    />
                                  ))
                                : "—"}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {n.source ? (
                              <a
                                href={n.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                              >
                                <LinkIcon className="w-4 h-4" /> Open
                              </a>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell>
                            {n.imageLink ? (
                              <a
                                href={n.imageLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-purple-600 hover:text-purple-800 font-medium transition-colors"
                              >
                                <ImageIcon className="w-4 h-4" /> View
                              </a>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={n.category?.name || "—"}
                              size="small"
                              sx={{
                                background:
                                  "linear-gradient(to right, #3b82f6, #8b5cf6)",
                                color: "white",
                                fontWeight: 600,
                                borderRadius: "8px",
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={n.subCategory?.name || "—"}
                              size="small"
                              sx={{
                                backgroundColor: alpha("#14b8a6", 0.15),
                                color: "#0f766e",
                                fontWeight: 500,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={n.typeOfNews || "—"}
                              size="small"
                              sx={{
                                backgroundColor: alpha("#f59e0b", 0.15),
                                color: "#d97706",
                                fontWeight: 500,
                              }}
                            />
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {n.publisherName || "—"}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {n.dateOfNews
                              ? new Date(n.dateOfNews).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  }
                                )
                              : "—"}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={n.scoring}
                              size="small"
                              sx={{
                                backgroundColor: alpha("#10b981", 0.15),
                                color: "#059669",
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box className="flex justify-center">
                              <Tooltip title="Edit News" placement="left">
                                <IconButton
                                  component={Link}
                                  to="/post-news"
                                  state={{ item: n, fromViewAll: true }}
                                  size="small"
                                  sx={{
                                    backgroundColor: alpha("#6366f1", 0.1),
                                    color: "#4f46e5",
                                    "&:hover": {
                                      backgroundColor: alpha("#6366f1", 0.2),
                                      transform: "scale(1.1)",
                                    },
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Delete News" placement="left">
                                <IconButton
                                  onClick={() => handleDelete(n.newsId)}
                                  size="small"
                                  sx={{
                                    backgroundColor: alpha("#ef4444", 0.15),
                                    color: "#dc2626",
                                    "&:hover": {
                                      backgroundColor: alpha("#ef4444", 0.25),
                                      transform: "scale(1.1)",
                                    },
                                    transition: "all 0.2s ease",
                                    ml: 1,
                                  }}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                    className="w-4 h-4"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M6 18L18 6M6 6l12 12"
                                    />
                                  </svg>
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      </Fade>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>

            {filteredNews.length === 0 ? (
              <div className="text-center py-12">
                <Newspaper className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <Typography variant="h6" className="text-gray-500">
                  No articles found
                </Typography>
                <Typography variant="body2" className="text-gray-400 mt-2">
                  Try adjusting your search or refresh the list.
                </Typography>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
                <Typography
                  variant="body2"
                  className="text-gray-600 font-medium"
                >
                  Showing {(page - 1) * itemsPerPage + 1}–
                  {Math.min(page * itemsPerPage, filteredNews.length)} of{" "}
                  {filteredNews.length} articles
                </Typography>

                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, v) => setPage(v)}
                  size="large"
                  showFirstButton
                  showLastButton
                  siblingCount={0}
                  boundaryCount={0}
                  sx={{
                    "& .MuiPaginationItem-root": {
                      borderRadius: "12px",
                      fontWeight: 600,
                      margin: "0 4px",
                      color: "#1e1e1e",
                      backgroundColor: "transparent",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        backgroundColor: "#1f2937",
                        color: "white",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                      },
                    },
                    "& .Mui-selected": {
                      backgroundColor: "#111827 !important",
                      color: "#f8fafc !important",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                      "&:hover": {
                        backgroundColor: "#0f172a !important",
                      },
                    },
                  }}
                />

                <Typography variant="body2" className="text-gray-600">
                  10 per page
                </Typography>
              </div>
            )}
          </CardContent>
        </Card>
      </Fade>
    </div>
  );
};

export default ViewAllNews;
