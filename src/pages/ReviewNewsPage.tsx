import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Avatar,
  Stack,
  Divider,
  IconButton,
  CircularProgress,
  Alert,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import InboxIcon from "@mui/icons-material/Inbox";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosConfig";
import type { AxiosError } from "axios";

interface RawNewsItem {
  rawNewsId: string;
  url: string;
  category?: string;
  title?: string;
  content?: string;
  thumbnail?: string;
  newsDetails?: {
    id?: string;
    title?: string;
    content?: string;
    thumbnail?: string;
    publisher_name?: string;
    date_of_news?: string;
  };
  newsDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  publisherName: string;
  imageLink?: string | null;
  timeAgo?: string;
  source?: string;
  category?: string;
  dateOfNews?: string;
  content?: string;
}

const GET_PENDING_URL = import.meta.env.VITE_GET_PENDING_NEWS_API_URL;
const REJECT_URL = import.meta.env.VITE_REJECT_NEWS_API_URL;

interface NewsCardProps {
  item: NewsItem;
  status: "idle" | "loading" | "approved" | "rejected";
  onApprove: (item: NewsItem) => void;
  onReject: (id: string) => void;
}

const NewsCard: React.FC<NewsCardProps> = ({
  item,
  status,
  onApprove,
  onReject,
}) => {
  const stringToColor = (str?: string) => {
    if (!str) return "#9e9e9e";
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return `hsl(${hash % 360}, 70%, 50%)`;
  };

  const avatarColor = React.useMemo(
    () => stringToColor(item.publisherName),
    [item.publisherName],
  );

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        transition: "transform 0.25s ease, box-shadow 0.3s ease",
        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
        },
      }}
    >
      {item.imageLink && (
        <Box
          sx={{
            width: "100%",
            height: { xs: 180, sm: 200, md: 230 },
            overflow: "hidden",
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
          }}
        >
          <CardMedia
            component="img"
            image={item.imageLink}
            alt={item.title}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </Box>
      )}
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {item.title}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            lineHeight: 1.5,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {item.summary}
        </Typography>

        {item.source && (
          <Typography
            variant="body2"
            color="primary"
            sx={{ mb: 2, cursor: "pointer", fontWeight: 600 }}
            onClick={() => window.open(item.source, "_blank")}
          >
            Read full article
          </Typography>
        )}

        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: avatarColor,
              fontWeight: 600,
            }}
          >
            {(item.publisherName || "U").charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="500">
              {item.publisherName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.timeAgo}
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {status === "approved" ? (
          <Box display="flex" justifyContent="center">
            <IconButton
              sx={{
                background: "linear-gradient(to right, #22c55e, #16a34a)",
                color: "white",
                width: 45,
                height: 45,
              }}
            >
              <DoneIcon />
            </IconButton>
          </Box>
        ) : status === "rejected" ? (
          <Box display="flex" justifyContent="center">
            <IconButton
              sx={{
                background: "linear-gradient(to right, #ef4444, #dc2626)",
                color: "white",
                width: 45,
                height: 45,
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        ) : status === "loading" ? (
          <Box display="flex" justifyContent="center">
            <CircularProgress size={32} thickness={5} />
          </Box>
        ) : (
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<CheckCircleIcon />}
              onClick={() => onApprove(item)}
              sx={{
                textTransform: "none",
                background: "linear-gradient(to right, #22c55e, #16a34a)",
                color: "white",
                fontWeight: 600,
              }}
            >
              Approve
            </Button>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<CancelIcon />}
              onClick={() => onReject(item.id)}
              sx={{
                textTransform: "none",
                borderColor: "#ef4444",
                color: "#dc2626",
                fontWeight: 600,
                "&:hover": { backgroundColor: "#fee2e2" },
              }}
            >
              Reject
            </Button>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

const ReviewNewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<
    Record<string, "idle" | "loading" | "approved" | "rejected">
  >({});

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 5;

  const fetchNews = async (page = 1) => {
    setLoading(true);
    setError(null);

    try {
      const offset = (page - 1) * pageSize;
      const response = await axiosInstance.get(GET_PENDING_URL, {
        params: { limit: pageSize, offset },
      });

      const payload = response.data;
      // New API returns { success: true, data: [...] }
      const rawNewsArray: RawNewsItem[] = payload?.data ?? [];

      const mappedNews = rawNewsArray.map(
        (raw): NewsItem => ({
          id: raw.rawNewsId,
          title: raw.newsDetails?.title || raw.title || "Untitled News",
          summary:
            raw.newsDetails?.content || raw.content || "No summary available",
          publisherName:
            raw.newsDetails?.publisher_name || raw.category || "Unknown",
          imageLink: raw.newsDetails?.thumbnail || null,
          timeAgo: raw.createdAt
            ? new Date(raw.createdAt).toLocaleString()
            : "Just now",
          category: raw.category || "Marketing",
          dateOfNews:
            raw.newsDetails?.date_of_news ||
            raw.newsDate ||
            raw.createdAt ||
            "",
          source: raw.url || "",
          content: raw.newsDetails?.content || raw.content || "",
        }),
      );

      setNews(mappedNews);
      setCurrentPage(page);

      // If we got less than pageSize items, we're on the last page
      if (rawNewsArray.length < pageSize) {
        const calculatedTotal = offset + rawNewsArray.length;
        setTotalPages(Math.ceil(calculatedTotal / pageSize));
      } else {
        // Estimate there might be more pages
        // We'll know we're at the end when we get less than pageSize items
        setTotalPages(page + 1);
      }
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;

      if (error.response?.status === 401) {
        return;
      }

      setNews([]);
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to load pending news";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(1);
  }, []);

  const handleApprove = async (item: NewsItem) => {
    if (actionStatus[item.id] === "loading") return;

    // Show notification that AI will process this news
    toast("AI-Enhanced Content", {
      duration: 3000,
      icon: "✨",
    });

    // Just navigate to post form with the raw news data
    // The approval and AI processing will happen when user submits the form
    navigate("/post-news", {
      state: {
        item: {
          title: item.title,
          summary: item.summary,
          content: item.content,
          imageLink: item.imageLink,
          source: item.source,
          category: item.category,
          dateOfNews: item.dateOfNews,
          publisherName: item.publisherName,
        },
        isNewFromReview: true,
        reviewNewsId: item.id,
        needsApproval: true, // Flag to indicate this needs approval before posting
        fromReviewNews: true, // Track that we came from review page
      },
    });
  };

  const handleReject = async (id: string) => {
    if (actionStatus[id] === "loading") return;
    setActionStatus((s) => ({ ...s, [id]: "loading" }));
    try {
      // Call new reject API with rawNewsId in URL
      await axiosInstance.delete(`${REJECT_URL}/${id}`);

      setActionStatus((s) => ({ ...s, [id]: "rejected" }));
      toast.error("News rejected and deleted", {
        icon: <CancelIcon sx={{ color: "#ef4444" }} />,
      });

      setTimeout(() => {
        setNews((n) => n.filter((x) => x.id !== id));
        setActionStatus((s) => {
          const copy = { ...s };
          delete copy[id];
          return copy;
        });
      }, 300);
    } catch (err: unknown) {
      setActionStatus((s) => ({ ...s, [id]: "idle" }));
      const msg = err instanceof Error ? err.message : "Failed to reject news";
      toast.error(msg);
    }
  };

  const getPageNumbers = () => {
    let start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages, start + 2);
    if (end - start < 2) {
      start = Math.max(1, end - 2);
    }

    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress size={60} thickness={5} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4, maxWidth: 800, mx: "auto" }}>
        <Toaster position="top-center" />
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => fetchNews(currentPage)}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4, backgroundColor: "#f9fafb", minHeight: "100vh" }}>
      <Toaster position="top-center" />
      <Box textAlign="center" mb={5}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            color: "#111827",
            letterSpacing: "1px",
            textTransform: "uppercase",
            fontFamily: "'Poppins', sans-serif",
            textShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
            position: "relative",
            display: "inline-block",
            px: 2,
            "&::after": {
              content: '""',
              position: "absolute",
              left: 0,
              bottom: 0,
              width: "100%",
              height: "4px",
              borderRadius: "2px",
              background: "linear-gradient(90deg, #4f46e5, #7c3aed)",
              transform: "scaleX(0.5)",
              transition: "transform 0.3s ease",
            },
            "&:hover::after": { transform: "scaleX(1)" },
          }}
        >
          Review News
        </Typography>
      </Box>

      {news.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "60vh",
            textAlign: "center",
            px: 3,
          }}
        >
          <Box
            sx={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 3,
              boxShadow: "0 8px 24px rgba(102, 126, 234, 0.3)",
            }}
          >
            <InboxIcon sx={{ fontSize: 60, color: "white" }} />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: "#111827",
              mb: 1.5,
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            All Caught Up!
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "#6b7280",
              maxWidth: 400,
              lineHeight: 1.6,
              fontSize: "1.05rem",
            }}
          >
            There are no pending news items to review at the moment. Check back
            later for new submissions.
          </Typography>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: { xs: 2, sm: 3 },
              px: { xs: 1, sm: 2 },
            }}
          >
            {news.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                status={actionStatus[item.id] ?? "idle"}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))}
          </Box>

          {totalPages > 1 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: 4,
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Button
                disabled={currentPage === 1}
                onClick={() => fetchNews(1)}
                sx={{
                  minWidth: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: "#f0f0f0",
                  "&:hover": { bgcolor: "#e0e0e0" },
                }}
              >
                «
              </Button>

              <Button
                disabled={currentPage === 1}
                onClick={() => fetchNews(currentPage - 1)}
                sx={{
                  minWidth: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: "#f0f0f0",
                  "&:hover": { bgcolor: "#e0e0e0" },
                }}
              >
                ‹
              </Button>
              {getPageNumbers().map((page) => (
                <Button
                  key={page}
                  onClick={() => fetchNews(page)}
                  sx={{
                    minWidth: 40,
                    height: 40,
                    borderRadius: "50%",
                    bgcolor: page === currentPage ? "#111" : "#f0f0f0",
                    color: page === currentPage ? "#fff" : "#111",
                    fontWeight: "bold",
                  }}
                >
                  {page}
                </Button>
              ))}

              <Button
                disabled={currentPage === totalPages}
                onClick={() => fetchNews(currentPage + 1)}
                sx={{
                  minWidth: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: "#f0f0f0",
                  "&:hover": { bgcolor: "#e0e0e0" },
                }}
              >
                ›
              </Button>

              <Button
                disabled={currentPage === totalPages}
                onClick={() => fetchNews(totalPages)}
                sx={{
                  minWidth: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: "#f0f0f0",
                  "&:hover": { bgcolor: "#e0e0e0" },
                }}
              >
                »
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default ReviewNewsPage;
