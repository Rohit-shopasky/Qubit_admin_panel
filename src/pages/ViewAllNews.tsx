import React, { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { fetchNewsThunk, deleteNewsThunk } from "../features/news/newsSlice";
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
  CircularProgress,
  Paper,
  Pagination,
  IconButton,
  Tooltip,
  InputBase,
  Button,
  Chip,
  Box,
} from "@mui/material";
import {
  Edit,
  Delete,
  Refresh,
  Search,
  Newspaper,
  Link as LinkIcon,
  Image as ImageIcon,
} from "@mui/icons-material";
import toast, { Toaster } from "react-hot-toast";
import { Link } from "react-router-dom";

const ViewAllNews: React.FC = () => {
  const dispatch = useAppDispatch();
  const { newsItems, loading } = useAppSelector((state) => state.news);
  const token = useAppSelector((state) => state.auth.token);

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 10;

  useEffect(() => {
    if (token) {
      dispatch(fetchNewsThunk(token));
    }
  }, [dispatch, token]);

  const filteredNews = useMemo(() => {
    return newsItems.filter((item) => {
      const search = searchTerm.toLowerCase();
      return (
        item.title?.toLowerCase().includes(search) ||
        item.summary?.toLowerCase().includes(search) ||
        item.category?.toLowerCase().includes(search) ||
        item.publisherName?.toLowerCase().includes(search)
      );
    });
  }, [newsItems, searchTerm]);

  const paginatedNews = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredNews.slice(start, start + itemsPerPage);
  }, [filteredNews, page, itemsPerPage]);

  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);

  const handleRefresh = () => {
    dispatch(fetchNewsThunk(token!));
    toast.success("Refreshed!");
  };

  const handleDelete = async (srNo: number) => {
    if (!window.confirm("Delete this news article?")) return;
    try {
      await dispatch(deleteNewsThunk({ srNo, token: token! })).unwrap();
      toast.success("Deleted!");
    } catch {
      toast.error("Failed to delete.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <CircularProgress size={60} thickness={5} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 px-4">
      <Toaster position="top-center" />

      {/* MAIN CARD */}
      <Card className="max-w-7xl mx-auto bg-white/95 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-6">
          {/* HEADER */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                <Newspaper className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  All News
                </h1>
                <p className="text-sm text-gray-600">
                  {filteredNews.length} total articles • {filteredNews.length}{" "}
                  filtered • Page {page} of {totalPages || 1}
                </p>
              </div>
            </div>
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium"
              sx={{ borderRadius: "12px", textTransform: "none" }}
            >
              Refresh
            </Button>
          </div>

          {/* SEARCH BAR */}
          <div className="flex gap-3 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <InputBase
                placeholder="Search by title, summary, category, or publisher..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <TableContainer
              component={Paper}
              elevation={0}
              className="rounded-xl"
            >
              <Table stickyHeader>
                <TableHead>
                  <TableRow className="bg-gradient-to-r from-indigo-50 to-purple-50">
                    {[
                      "Title",
                      "Summary",
                      "Source",
                      "Image Link",
                      "Category",
                      "Sub-Category",
                      "Type of News",
                      "Publisher Name",
                      "Date of News",
                      "Scoring",
                      "Sr. No",
                    ].map((header) => (
                      <TableCell
                        key={header}
                        className="font-semibold text-gray-700"
                      >
                        {header}
                      </TableCell>
                    ))}
                    <TableCell className="text-center font-semibold">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedNews.map((news) => (
                    <TableRow
                      key={news.srNo}
                      className="<TableRow key={news.id || news.srNo || Math.random()}>
    hover:bg-gray-50 transition-colors"
                    >
                      <TableCell className="font-medium">
                        {news.title}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {news.summary}
                      </TableCell>
                      <TableCell>
                        <a
                          href={news.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center gap-1"
                        >
                          <LinkIcon className="w-4 h-4" /> View Source
                        </a>
                      </TableCell>
                      <TableCell>
                        {news.imageLink ? (
                          <a
                            href={news.imageLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center gap-1"
                          >
                            <ImageIcon className="w-4 h-4" /> View Image
                          </a>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={news.category}
                          size="small"
                          className="bg-blue-100 text-blue-800"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={news.subCategory}
                          size="small"
                          className="bg-teal-100 text-teal-800"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={news.typeOfNews}
                          size="small"
                          className="bg-yellow-100 text-yellow-800"
                        />
                      </TableCell>
                      <TableCell>{news.publisherName}</TableCell>
                      <TableCell>
                        {new Date(news.dateOfNews).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={news.scoring}
                          size="small"
                          className="bg-green-100 text-green-800 font-medium"
                        />
                      </TableCell>
                      <TableCell>#{news.srNo}</TableCell>
                      <TableCell>
                        <Box className="flex justify-center gap-1">
                          <Tooltip title="Edit">
                            <IconButton
                              component={Link}
                              to={`/edit-news/${news.srNo}`}
                              size="small"
                              color="primary"
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              onClick={() => handleDelete(news.srNo)}
                              size="small"
                              color="error"
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
            <Typography variant="body2" className="text-gray-600">
              {filteredNews.length} total articles • Page {page} of{" "}
              {totalPages || 1}
            </Typography>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, v) => setPage(v)}
              color="primary"
              size="large"
              showFirstButton
              showLastButton
            />
            <Typography variant="body2" className="text-gray-600">
              10 items per page
            </Typography>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ViewAllNews;
