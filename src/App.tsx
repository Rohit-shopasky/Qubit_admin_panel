import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import PostForm from "./pages/PostForm";
import ViewAllNews from "./pages/ViewAllNews";
import ReviewNewsPage from "./pages/ReviewNewsPage";
import TagForm from "./pages/TagForm";
import ProtectedRoute from "./components/ProtectedRoute";
import { RootRedirect } from "./components/RootRedirect";

const App: React.FC = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/post-news"
          element={
            <ProtectedRoute>
              <PostForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/review-news"
          element={
            <ProtectedRoute>
              <ReviewNewsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/news"
          element={
            <ProtectedRoute>
              <ViewAllNews />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-tag"
          element={
            <ProtectedRoute>
              <TagForm />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
};
export default App;
