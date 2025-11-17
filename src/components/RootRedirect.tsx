import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks/useAppSelector";

export const RootRedirect = () => {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  return <Navigate to={isAuthenticated ? "/review-news" : "/login"} replace />;
};
