import React from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { logout } from "../features/auth/authSlice";
import { FiLogOut, FiLogIn } from "react-icons/fi";
import { MdVisibility } from "react-icons/md";
import axiosInstance from "../utils/axiosConfig";

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  axiosInstance.defaults.headers.common["Authorization"] = "";
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <nav className="w-full bg-[#0C0D11]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 cursor-pointer select-none">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#7367F0] to-[#5E50EE] text-white font-bold flex items-center justify-center shadow-lg">
            Q
          </div>
          <div>
            <p className="text-[15px] font-bold text-white">Q-Bit Admin</p>
            <p className="text-[10px] text-gray-400 -mt-1">
              News Management System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/news")}
            className="flex items-center gap-2 text-white/90 hover:text-white font-medium px-5 py-2 rounded-lg border border-white/20 hover:border-white/40 transition-all duration-200 bg-white/5 text-sm"
          >
            <MdVisibility className="text-lg" />
            View All News
          </button>

          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-[#5E50EE] to-[#7A5FFF] text-white font-semibold text-sm hover:brightness-110 transition-all duration-200"
            >
              <FiLogOut className="text-lg" />
              Logout
            </button>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-[#5E50EE] to-[#7A5FFF] text-white font-semibold text-sm hover:brightness-110 transition-all duration-200"
            >
              <FiLogIn className="text-lg" />
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
