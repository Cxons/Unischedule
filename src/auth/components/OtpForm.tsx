import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // ✅ replaces next/navigation
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, RotateCcw } from "lucide-react";

interface OTPFormProps {
  email?: string;
}
const api_base_url = import.meta.env.VITE_API_BASE_URL;

export function OTPForm({ email }: OTPFormProps) {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [userType, setUserType] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    const savedUserType = localStorage.getItem("userRole");
    const savedUserEmail = localStorage.getItem("userEmail");

    if (savedUserType) setUserType(savedUserType);
    if (savedUserEmail) setUserEmail(savedUserEmail);
  }, []);

  // ✅ OTP verification
  const verifyMutation = useMutation({
    mutationFn: async (otpCode: string) => {
      const response = await fetch(`${api_base_url}/api/v1/auth/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          otp: otpCode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "OTP verification failed");
      }

      return response.json();
    },
    onSuccess: () => {
      toast.success("Email verified successfully!");
      setTimeout(() => {
        navigate("/auth/login"); // ✅ instead of router.push
      }, 1000);
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "OTP verification failed. Please try again."
      );
      setError(error.message || "Invalid OTP. Please try again.");
      setOtp(["", "", "", "", "", ""]);
    },
  });

  // ✅ Resend OTP
  const resendMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`${api_base_url}/api/v1/auth/otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          usertype: userType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to resend OTP");
      }

      return response.json();
    },
    onSuccess: () => {
      toast.success("OTP resent to your email!");
      setError("");
      setResendTimer(60);
      const interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to resend OTP. Please try again.");
    },
  });

  const handleOTPChange = (index: number, value: string) => {
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError("");

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }

    if (newOtp.every((digit) => digit !== "")) {
      verifyMutation.mutate(newOtp.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").slice(0, 6);
    if (/^\d+$/.test(text)) {
      const newOtp = text
        .split("")
        .concat(Array(6 - text.length).fill(""))
        .slice(0, 6);
      setOtp(newOtp as string[]);
      if (newOtp.every((digit) => digit !== "")) {
        verifyMutation.mutate(newOtp.join(""));
      }
    }
  };

  const isLoading = verifyMutation.isPending || resendMutation.isPending;

  return (
    <Card className="border-0 shadow-xl bg-card w-full max-w-md">
      <CardHeader className="space-y-2 border-b border-border text-center">
        <CardTitle className="text-3xl font-bold text-primary">
          Verify Your Email
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          We've sent a 6-digit code to your email address
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-lg text-sm font-medium text-center">
            {error}
          </div>
        )}

        {/* OTP Input Fields */}
        <div className="space-y-6">
          <p className="text-sm text-muted-foreground text-center">
            Enter your 6-digit OTP code
          </p>
          <div
            className="grid grid-cols-6 gap-2 sm:gap-3"
            onPaste={handlePaste}
          >
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOTPChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={isLoading}
                className={`w-full aspect-square text-center text-2xl font-bold rounded-lg border-2 transition-all focus:outline-none ${
                  digit
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-muted border-border text-foreground hover:border-primary/50"
                } ${error ? "border-destructive" : ""} ${
                  isLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              />
            ))}
          </div>

          {isLoading && verifyMutation.isPending && (
            <div className="flex items-center justify-center gap-2 py-4">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">
                Verifying OTP...
              </span>
            </div>
          )}
        </div>

        {/* Resend OTP Section */}
        <div className="border-t border-border pt-6 space-y-3">
          <p className="text-sm text-muted-foreground text-center">
            Didn't receive the code?
          </p>
          <Button
            onClick={() => resendMutation.mutate()}
            disabled={resendTimer > 0 || isLoading}
            variant="outline"
            className="w-full flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          You can also paste the entire code by clicking on any field and
          pasting
        </p>
      </CardContent>
    </Card>
  );
}
