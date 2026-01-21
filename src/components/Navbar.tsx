import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { logout } from "../features/auth/authSlice";
import { FiLogOut, FiLogIn, FiArrowLeft } from "react-icons/fi";
import {
  MdVisibility,
  MdAddCircleOutline,
  MdRateReview,
  MdLabel,
} from "react-icons/md";
import axiosInstance from "../utils/axiosConfig";

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const isLoginPage = location.pathname === "/login";
  const isNewsPage = location.pathname === "/news";
  const isPostNewsPage = location.pathname === "/post-news";
  const isReviewNewsPage = location.pathname === "/review-news";
  const isCreateTagPage = location.pathname === "/create-tag";

  return (
    <nav className="w-full bg-[#0C0D11]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => navigate("/post-news")}
          >
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-[#7367F0] to-[#5E50EE] text-white font-bold flex items-center justify-center shadow-lg">
              Q
            </div>
            <div>
              <p className="text-[15px] font-bold text-white">Q-Bit Admin</p>
              <p className="text-[10px] text-gray-400 -mt-1">
                News Management System
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {isAuthenticated !== null && (
              <>
                {isNewsPage && (
                  <button
                    onClick={() => navigate("/post-news")}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-white/90 hover:text-white font-medium transition-all whitespace-nowrap"
                  >
                    <FiArrowLeft className="text-lg" />
                    Back to Admin
                  </button>
                )}

                {(isPostNewsPage || isReviewNewsPage || isCreateTagPage) &&
                  isAuthenticated && (
                    <>
                      <button
                        onClick={() => navigate("/post-news")}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-white/90 hover:text-white font-medium transition-all whitespace-nowrap"
                      >
                        <MdAddCircleOutline className="text-lg" />
                        Post News
                      </button>

                      <button
                        onClick={() => navigate("/review-news")}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-white/90 hover:text-white font-medium transition-all whitespace-nowrap"
                      >
                        <MdRateReview className="text-lg" />
                        Review News
                      </button>

                      <button
                        onClick={() => navigate("/news")}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-white/90 hover:text-white font-medium transition-all whitespace-nowrap"
                      >
                        <MdVisibility className="text-lg" />
                        View All News
                      </button>

                      <button
                        onClick={() => navigate("/create-tag")}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-white/90 hover:text-white font-medium transition-all whitespace-nowrap"
                      >
                        <MdLabel className="text-lg" />
                        Create Tag
                      </button>

                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-[#5E50EE] to-[#7A5FFF] hover:brightness-110 transition-all whitespace-nowrap"
                      >
                        <FiLogOut className="text-lg" />
                        Logout
                      </button>
                    </>
                  )}

                {!isAuthenticated && !isLoginPage && (
                  <button
                    onClick={() => navigate("/login")}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-[#5E50EE] to-[#7A5FFF] text-white font-semibold text-sm hover:brightness-110 transition-all duration-200"
                  >
                    <FiLogIn className="text-lg" />
                    Login
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
