import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import PostForm from "./pages/PostForm";
import ViewAllNews from "./pages/ViewAllNews";
import ReviewNewsPage from "./pages/ReviewNewsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { RootRedirect } from "./components/RootRedirect";

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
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

          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
