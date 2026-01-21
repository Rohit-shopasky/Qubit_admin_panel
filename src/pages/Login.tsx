import React, { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { login } from "../features/auth/authSlice";
import {
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import toast, { Toaster } from "react-hot-toast";

interface LoginForm {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>();

  const { isAuthenticated, error, loading } = useAppSelector(
    (state) => state.auth,
  );

  const redirectTo = "/review-news";
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit: SubmitHandler<LoginForm> = async (data) => {
    try {
      await dispatch(login(data)).unwrap();
      toast.success("Login successful!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-white via-blue-100 to-purple-200">
      <Toaster position="top-center" />
      <Card className="w-full max-w-md backdrop-blur-xl bg-white/80 shadow-2xl rounded-[28px]">
        <CardContent className="px-10 py-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-blue-700 text-white text-xl font-bold rounded-xl w-12 h-12 flex items-center justify-center shadow-lg">
              🔑
            </div>
            <div>
              <h1 className="font-bold text-3xl tracking-tight text-gray-900">
                Admin Login
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Access the Q-Bit News Management System
              </p>
            </div>
          </div>

          {error && (
            <Alert severity="error" className="mb-4">
              {error}
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >
            <div>
              <Typography variant="body2" className="text-gray-800 font-medium">
                Email
              </Typography>
              <TextField
                aria-label="Email address"
                placeholder="Enter your email"
                type="email"
                autoComplete="email"
                fullWidth
                variant="outlined"
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email address",
                  },
                })}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    "&:hover fieldset": { borderColor: "#2563eb" },
                    "&.Mui-focused fieldset": {
                      borderColor: "#7c3aed",
                      boxShadow: "0 0 6px rgba(124, 58, 237, 0.4)",
                    },
                  },
                }}
              />
            </div>

            <div>
              <Typography variant="body2" className="text-gray-800 font-medium">
                Password
              </Typography>
              <TextField
                aria-label="Password"
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                fullWidth
                variant="outlined"
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        onMouseDown={(e) => e.preventDefault()}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    "&:hover fieldset": { borderColor: "#2563eb" },
                    "&.Mui-focused fieldset": {
                      borderColor: "#7c3aed",
                      boxShadow: "0 0 6px rgba(124, 58, 237, 0.4)",
                    },
                  },
                }}
              />
            </div>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isSubmitting || loading}
              sx={{
                py: 1.5,
                fontSize: "1rem",
                fontWeight: "600",
                borderRadius: "12px",
                background: "linear-gradient(to right, #5E50EE, #7A5FFF)",
                color: "#fff",
                "&.Mui-disabled": { color: "#fff", opacity: 0.8 },
                "&:hover": { filter: "brightness(1.1)" },
              }}
            >
              {isSubmitting || loading ? "Logging in..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
