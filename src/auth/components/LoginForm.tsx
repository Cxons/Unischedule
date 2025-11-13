import type React from "react";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Eye, EyeOff, BookOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { saveAccessToken } from "@/lib/auth/token";

interface LoginFormData {
  email: string;
  password: string;
}

const api_base_url = import.meta.env.VITE_API_BASE_URL;

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [lecturerPosition, setLecturerPosition] = useState<string | null>(null);
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  useEffect(() => {
    const savedRole = localStorage.getItem("userRole");
    const lecturerPosition = localStorage.getItem("lecturerPosition");
    setLecturerPosition(lecturerPosition);
    setUserRole(savedRole);
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (payload: LoginFormData & { role: string }) => {
      console.log("user role is this", userRole);
      const response = await fetch(`${api_base_url}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
          role: userRole,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Login failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast.success("Login successful! Redirecting...");
      const accessToken = data.Data?.AccessToken || data.accessToken;
      if (accessToken) {
        saveAccessToken(accessToken);
      }
      localStorage.setItem("authToken", data.token || "");

      setTimeout(() => {
        if (userRole == "admin") {
          window.location.href = "/admin/create/university";
        }
        if (userRole == "student") {
          window.location.href = "/universities";
        }
        if (userRole == "lecturer") {
          if (lecturerPosition != "dean" && lecturerPosition != "hod") {
            window.location.href = "/reg/requestconfirmation/lecturer";
          }
          if (lecturerPosition == "dean") {
            window.location.href = "/reg/requestconfirmation/dean";
          }
          if (lecturerPosition == "hod") {
            window.location.href = "/reg/requestconfirmation/hod";
          }
        }
      }, 1500);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Login failed. Please try again.");
      setError(error.message || "An error occurred. Please try again.");
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      toast.error("Please fill in all fields");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email");
      toast.error("Please enter a valid email");
      return false;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      toast.error("Password must be at least 8 characters");
      return false;
    }
    if (!userRole) {
      setError("No role found. Please sign up first.");
      toast.error("No role found. Please sign up first.");
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    loginMutation.mutate({
      ...formData,
      role: userRole!,
    });
  };

  const isLoading = loginMutation.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex flex-col items-center justify-center px-4 py-8">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-md">
        {/* Header with logo */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">UniTimetable</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Manage your academic schedule with ease
          </p>
        </div>

        <Card className="border-0 shadow-lg bg-card/95 backdrop-blur-sm">
          <CardHeader className="space-y-3 border-b border-border">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Sign in to your account to continue
            </CardDescription>
            {userRole && (
              <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-lg border border-primary/20">
                <span className="text-xs font-medium text-primary">Role: </span>
                <span className="text-xs font-semibold text-primary capitalize">
                  {userRole}
                </span>
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            {error && (
              <div className="p-4 bg-destructive/10 text-destructive rounded-lg text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-semibold text-foreground"
                >
                  Email Address
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  className="border-2 border-border focus:border-primary bg-background text-foreground placeholder:text-muted-foreground/60 transition-colors"
                />
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-foreground"
                >
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    className="border-2 border-border focus:border-primary pr-10 bg-background text-foreground placeholder:text-muted-foreground/60 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-lg transition-all flex items-center justify-center gap-2 mt-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="px-2 bg-card text-muted-foreground">
                  New user?
                </span>
              </div>
            </div>

            {/* Sign up link */}
            <Link to="/auth/register">
              <Button
                variant="outline"
                className="w-full border-2 border-primary/30 hover:border-primary hover:bg-primary/5 text-foreground font-semibold h-11 rounded-lg transition-all bg-transparent"
              >
                Create Account
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Footer text */}
        <p className="text-xs text-center text-muted-foreground mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
