import type React from "react";
import { useState } from "react";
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
import { Loader2, Eye, EyeOff } from "lucide-react";

type Step = "email-password" | "personal-info" | "role" | "lecturer-position";
const api_base_url = import.meta.env.VITE_API_BASE_URL;

interface FormData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "student" | "lecturer" | "admin" | "";
  lecturerPosition: "dean" | "hod" | "none" | "";
}

interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: string;
  lecturer_position?: string;
}

export function SignupForm() {
  const [step, setStep] = useState<Step>("email-password");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    role: "",
    lecturerPosition: "",
  });

  const registerMutation = useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const response = await fetch(`${api_base_url}/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Registration failed");
      }

      return response.json();
    },
    onSuccess: () => {
      localStorage.setItem("userRole", formData.role);
      localStorage.setItem("userEmail", formData.email);
      toast.success(
        "Registration successful! An OTP has been sent to your email."
      );
      setTimeout(() => {
        window.location.href = "/auth/otp";
      }, 1500);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Registration failed. Please try again.");
      setError(error.message || "An error occurred. Please try again.");
    },
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const validateEmailPassword = () => {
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
    return true;
  };

  const validatePersonalInfo = () => {
    if (!formData.firstName || !formData.lastName) {
      setError("Please fill in all fields");
      toast.error("Please fill in all fields");
      return false;
    }
    if (
      !/^[a-zA-Z]+$/.test(formData.firstName) ||
      !/^[a-zA-Z]+$/.test(formData.lastName)
    ) {
      setError("Names should only contain letters");
      toast.error("Names should only contain letters");
      return false;
    }
    return true;
  };

  const handleEmailPasswordNext = () => {
    if (!validateEmailPassword()) return;
    setError("");
    toast.loading("Moving to next step...");
    setTimeout(() => {
      setStep("personal-info");
      toast.dismiss();
    }, 500);
  };

  const handlePersonalInfoNext = () => {
    if (!validatePersonalInfo()) return;
    setError("");
    toast.loading("Moving to next step...");
    setTimeout(() => {
      setStep("role");
      toast.dismiss();
    }, 500);
  };

  const handleRoleSelect = (selectedRole: "student" | "lecturer" | "admin") => {
    setFormData((prev) => ({ ...prev, role: selectedRole }));
    if (selectedRole === "lecturer") {
      toast.loading("Loading lecturer positions...");
      setTimeout(() => {
        setStep("lecturer-position");
        toast.dismiss();
      }, 500);
    }
  };

  const handleLecturerPositionSelect = (position: "dean" | "hod" | "none") => {
    setFormData((prev) => ({ ...prev, lecturerPosition: position }));
  };

  const handleFinalSubmit = () => {
    if (
      formData.lecturerPosition == "dean" ||
      formData.lecturerPosition == "hod"
    ) {
      localStorage.setItem("lecturerPosition", formData.lecturerPosition);
    }
    const payload: RegisterPayload = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      password: formData.password,
      role: formData.role as string,
      ...(formData.role === "lecturer" &&
        formData.lecturerPosition !== "none" && {
          lecturer_position: formData.lecturerPosition,
        }),
    };

    registerMutation.mutate(payload);
  };

  const handleBack = () => {
    if (step === "personal-info") {
      setStep("email-password");
      setError("");
    } else if (step === "role") {
      setStep("personal-info");
      setError("");
    } else if (step === "lecturer-position") {
      setStep("role");
      setError("");
      setFormData((prev) => ({ ...prev, lecturerPosition: "" }));
    }
  };

  const isReadyToSubmit = () => {
    if (formData.role === "lecturer") {
      return formData.lecturerPosition !== "";
    }
    return formData.role !== "";
  };

  const isLoading = registerMutation.isPending;

  return (
    <Card className="border-0 shadow-xl bg-card">
      <CardHeader className="space-y-2 border-b border-border">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-3xl font-bold text-primary">
              Create Account
            </CardTitle>
            <CardDescription className="text-muted-foreground mt-1">
              {step === "email-password" && "Enter your email and password"}
              {step === "personal-info" && "Tell us your name"}
              {step === "role" && "Choose your role"}
              {step === "lecturer-position" && "What is your position?"}
            </CardDescription>
          </div>
          <div className="text-sm font-semibold text-primary">
            {step === "email-password" && "1/4"}
            {step === "personal-info" && "2/4"}
            {step === "role" && "3/4"}
            {step === "lecturer-position" && "4/4"}
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex gap-2 mt-4">
          {(
            [
              "email-password",
              "personal-info",
              "role",
              "lecturer-position",
            ] as Step[]
          ).map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full transition-all ${
                s === step
                  ? "bg-primary"
                  : [
                      "email-password",
                      "personal-info",
                      "role",
                      "lecturer-position",
                    ].indexOf(s) <
                    [
                      "email-password",
                      "personal-info",
                      "role",
                      "lecturer-position",
                    ].indexOf(step)
                  ? "bg-primary/50"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        {/* Step 1: Email & Password */}
        {step === "email-password" && (
          <div className="space-y-4">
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
                className="border-2 border-border focus:border-primary bg-background text-foreground"
              />
            </div>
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
                  placeholder="At least 8 characters"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="border-2 border-border focus:border-primary pr-10 bg-background text-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Personal Info */}
        {step === "personal-info" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="firstName"
                className="text-sm font-semibold text-foreground"
              >
                First Name
              </label>
              <Input
                id="firstName"
                name="firstName"
                placeholder="John"
                value={formData.firstName}
                onChange={handleInputChange}
                className="border-2 border-border focus:border-primary bg-background text-foreground"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="lastName"
                className="text-sm font-semibold text-foreground"
              >
                Last Name
              </label>
              <Input
                id="lastName"
                name="lastName"
                placeholder="Doe"
                value={formData.lastName}
                onChange={handleInputChange}
                className="border-2 border-border focus:border-primary bg-background text-foreground"
              />
            </div>
          </div>
        )}

        {/* Step 3: Role Selection */}
        {step === "role" && (
          <div className="space-y-3">
            {["student", "lecturer", "admin"].map((role) => (
              <button
                key={role}
                onClick={() =>
                  handleRoleSelect(role as "student" | "lecturer" | "admin")
                }
                disabled={isLoading}
                className={`w-full p-4 border-2 rounded-lg transition-colors text-left font-semibold capitalize ${
                  formData.role === role
                    ? "bg-primary/10 border-primary text-primary"
                    : "border-border hover:bg-primary/10 hover:border-primary text-foreground"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        )}

        {/* Step 4: Lecturer Position */}
        {step === "lecturer-position" && (
          <div className="space-y-3">
            {["dean", "hod", "none"].map((position) => (
              <button
                key={position}
                onClick={() =>
                  handleLecturerPositionSelect(
                    position as "dean" | "hod" | "none"
                  )
                }
                disabled={isLoading}
                className={`w-full p-4 border-2 rounded-lg transition-colors text-left font-semibold capitalize ${
                  formData.lecturerPosition === position
                    ? "bg-primary/10 border-primary text-primary"
                    : "border-border hover:bg-primary/10 hover:border-primary text-foreground"
                }`}
              >
                {position === "dean"
                  ? "Dean"
                  : position === "hod"
                  ? "Head of Department (HOD)"
                  : "None"}
              </button>
            ))}
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Navigation Buttons */}
        {!isLoading && (
          <div className="flex gap-3 pt-4">
            {step !== "email-password" && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex-1 bg-transparent"
              >
                Back
              </Button>
            )}
            {step === "email-password" && (
              <Button
                onClick={handleEmailPasswordNext}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Next
              </Button>
            )}
            {step === "personal-info" && (
              <Button
                onClick={handlePersonalInfoNext}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Next
              </Button>
            )}
            {(step === "role" || step === "lecturer-position") &&
              isReadyToSubmit() && (
                <Button
                  onClick={handleFinalSubmit}
                  disabled={isLoading}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Submit
                </Button>
              )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
