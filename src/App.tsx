import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { useAppDispatch } from "./hooks/useAppSelector";
import { login } from "./features/auth/authSlice";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import PostForm from "./pages/PostForm";
import ViewAllNews from "./pages/ViewAllNews";
import EditNews from "./pages/EditNews";
import ProtectedRoute from "./components/ProtectedRoute";
import { Navigate } from "react-router-dom";

const AppInitializer: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      dispatch(login({ email: "", password: "" }));
    }
  }, [dispatch]);

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppInitializer>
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
              path="/news"
              element={
                <ProtectedRoute>
                  <ViewAllNews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-news/:srNo"
              element={
                <ProtectedRoute>
                  <EditNews />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AppInitializer>
    </Provider>
  );
};

export default App;
