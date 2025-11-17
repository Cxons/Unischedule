import type React from "react";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { LogoUpload } from "./logoUpload";
import { api_base_url } from "@/lib/constants/constant";
import { apiClient } from "@/lib/api/client";

interface UniversityFormData {
  uniName: string;
  uniLogo: string;
  uniAbbr: string;
  uniEmail: string;
  uniWebsite: string;
  uniPhoneNumber: string;
  uniAddr: string;
  currentSession: string;
}
interface University {
  UniversityID: string;
  UniversityName: string;
  UniversityLogo: string | null;
  UniversityAbbr: string | null;
  Email: string;
  Website: string | null;
  PhoneNumber: string;
  UniversityAddr: string | null;
  CurrentSession: string | null;
  CreatedAt: string | null;
  UpdatedAt: string | null;
}

export function CreateUniversityForm() {
  const [formData, setFormData] = useState<UniversityFormData>({
    uniName: "",
    uniLogo: "",
    uniAbbr: "",
    uniEmail: "",
    uniWebsite: "",
    uniPhoneNumber: "",
    uniAddr: "",
    currentSession: "",
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "Basic Information",
      description: "University name and abbreviation",
      fields: ["uniName", "uniAbbr"],
    },
    {
      title: "Contact Details",
      description: "Email and phone number",
      fields: ["uniEmail", "uniPhoneNumber"],
    },
    {
      title: "Address & Website",
      description: "Location and web presence",
      fields: ["uniAddr", "uniWebsite"],
    },
    {
      title: "Logo & Session",
      description: "University logo and academic session",
      fields: ["uniLogo", "currentSession"],
    },
  ];

  const createUniversityMutation = useMutation({
    mutationFn: async (data: UniversityFormData) => {
      console.log("the data", data);
      const res = await apiClient.post<{
        Message: string;
        Data: University;
        StatusCode: number;
        StatusCodeMessage: string;
      }>(`${api_base_url}/api/v1/registration/admin/university`, data);
      localStorage.setItem("universityId", res.Data.UniversityID);

      return res;
    },
    onSuccess: () => {
      toast.success("University created successfully!");
      setFormData({
        uniName: "",
        uniLogo: "",
        uniAbbr: "",
        uniEmail: "",
        uniWebsite: "",
        uniPhoneNumber: "",
        uniAddr: "",
        currentSession: "",
      });
      setLogoPreview(null);
      setCurrentStep(0);
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (url: string) => {
    setFormData((prev) => ({ ...prev, uniLogo: url }));
  };

  const isStepValid = () => {
    const fields = steps[currentStep].fields;
    return fields.every((field) => {
      const value = formData[field as keyof UniversityFormData];
      return value && value.trim() !== "";
    });
  };

  const isFormValid = () => {
    return (
      formData.uniName &&
      formData.uniEmail &&
      formData.uniPhoneNumber &&
      formData.uniAddr &&
      formData.currentSession &&
      formData.uniLogo
    );
  };

  const handleNextStep = () => {
    if (isStepValid()) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    } else {
      toast.error("Please fill all fields in this step");
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid()) {
      createUniversityMutation.mutate(formData);
    } else {
      toast.error("Please complete all steps");
    }
  };

  const step = steps[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-lg">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Create University
              </h1>
              <p className="text-slate-600">
                Setup a new university in the system
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex gap-2">
            {steps.map((_, index) => (
              <div key={index} className="flex-1">
                <div
                  className={`h-1 rounded-full transition-all duration-300 ${
                    index <= currentStep
                      ? "bg-gradient-to-r from-blue-600 to-blue-500 shadow-lg shadow-blue-500/50"
                      : "bg-slate-300"
                  }`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm text-slate-600">
            Step {currentStep + 1} of {steps.length}
          </div>
        </div>

        {/* Main Card */}
        <Card className="border-0 shadow-xl">
          <form onSubmit={handleSubmit} className="p-8">
            {/* Step Title */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                {step.title}
              </h2>
              <p className="text-slate-600 mt-1">{step.description}</p>
            </div>

            {/* Form Fields */}
            <div className="space-y-6 mb-8">
              {currentStep === 0 && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      University Name
                    </label>
                    <Input
                      type="text"
                      name="uniName"
                      value={formData.uniName}
                      onChange={handleInputChange}
                      placeholder="e.g., University of Technology"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Abbreviation
                    </label>
                    <Input
                      type="text"
                      name="uniAbbr"
                      value={formData.uniAbbr}
                      onChange={handleInputChange}
                      placeholder="e.g., UTech"
                      className="h-11 text-base"
                      maxLength={10}
                    />
                  </div>
                </>
              )}

              {currentStep === 1 && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      name="uniEmail"
                      value={formData.uniEmail}
                      onChange={handleInputChange}
                      placeholder="admin@university.edu"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Phone Number
                    </label>
                    <Input
                      type="tel"
                      name="uniPhoneNumber"
                      value={formData.uniPhoneNumber}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 000-0000"
                      className="h-11 text-base"
                    />
                  </div>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Address
                    </label>
                    <Input
                      type="text"
                      name="uniAddr"
                      value={formData.uniAddr}
                      onChange={handleInputChange}
                      placeholder="123 University Ave, City, State"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Website
                    </label>
                    <Input
                      type="url"
                      name="uniWebsite"
                      value={formData.uniWebsite}
                      onChange={handleInputChange}
                      placeholder="https://university.edu"
                      className="h-11 text-base"
                    />
                  </div>
                </>
              )}

              {currentStep === 3 && (
                <>
                  <div>
                    <LogoUpload
                      onUpload={handleLogoUpload}
                      logoPreview={logoPreview}
                      setLogoPreview={setLogoPreview}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Current Academic Session
                    </label>
                    <Input
                      type="text"
                      name="currentSession"
                      value={formData.currentSession}
                      onChange={handleInputChange}
                      placeholder="e.g., 2024/2025"
                      className="h-11 text-base"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-3">
              {currentStep > 0 && (
                <Button
                  type="button"
                  onClick={handlePrevStep}
                  variant="outline"
                  className="flex-1 bg-transparent"
                >
                  Previous
                </Button>
              )}

              {currentStep < steps.length - 1 ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg"
                  disabled={!isStepValid()}
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white shadow-lg"
                  disabled={
                    !isFormValid() || createUniversityMutation.isPending
                  }
                >
                  {createUniversityMutation.isPending
                    ? "Creating..."
                    : "Create University"}
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
