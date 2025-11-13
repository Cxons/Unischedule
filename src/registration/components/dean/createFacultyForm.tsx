import type React from "react";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { BookOpen, Sparkles, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface FacultyFormData {
  facultyName: string;
  facultyCode: string;
  universityId: string;
  startDate: string;
  endDate: string;
}

export function CreateFacultyForm() {
  const [formData, setFormData] = useState<FacultyFormData>({
    facultyName: "",
    facultyCode: "",
    universityId: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    const storedUniversityId = localStorage.getItem("universityId");
    if (storedUniversityId) {
      setFormData((prev) => ({ ...prev, universityId: storedUniversityId }));
    } else {
      toast.error(
        "University not found. Please go back and select a university."
      );
    }
  }, []);

  const generateFacultyCode = (name: string): string => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);
  };

  const createFacultyMutation = useMutation({
    mutationFn: async (data: FacultyFormData) => {
      const payload = {
        facultyName: data.facultyName,
        facultyCode: data.facultyCode,
        universityId: data.universityId,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
      };
      return apiClient.post(
        `${api_base_url}/api/v1/registration/dean/faculty`,
        payload
      );
    },
    onSuccess: () => {
      toast.success("Faculty created successfully!");
      setFormData({
        facultyName: "",
        facultyCode: "",
        universityId: formData.universityId,
        startDate: "",
        endDate: "",
      });
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "facultyName") {
      const generatedCode = generateFacultyCode(value);
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        facultyCode: generatedCode,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const isFormValid = () => {
    return (
      formData.facultyName &&
      formData.facultyCode &&
      formData.universityId &&
      formData.startDate
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid()) {
      createFacultyMutation.mutate(formData);
    } else {
      toast.error("Please fill all required fields");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-600 to-emerald-500 flex items-center justify-center shadow-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Create Faculty
              </h1>
              <p className="text-slate-600">
                Add a new faculty and set your term period
              </p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <Card className="border-0 shadow-xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8">
            {/* Faculty Information Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                Faculty Information
              </h2>
              <p className="text-slate-600 mt-1">
                Set up your faculty with a name and code
              </p>
            </div>

            <div className="space-y-8 mb-12">
              {/* Faculty Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Faculty Name
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    name="facultyName"
                    value={formData.facultyName}
                    onChange={handleInputChange}
                    placeholder="e.g., Faculty of Engineering"
                    className="h-12 text-base pl-4 pr-12 border-2 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 transition-all"
                  />
                  {formData.facultyName && (
                    <Sparkles className="absolute right-4 top-3.5 w-5 h-5 text-emerald-500" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Enter the full name of the faculty
                </p>
              </div>

              {/* Faculty Code - Auto Generated */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Faculty Code
                </label>
                <div className="relative">
                  <div className="absolute inset-0 rounded-md bg-gradient-to-r from-emerald-50 to-emerald-100 pointer-events-none" />
                  <Input
                    type="text"
                    name="facultyCode"
                    value={formData.facultyCode}
                    onChange={handleInputChange}
                    placeholder="Auto-generated abbreviation"
                    maxLength={4}
                    className="relative h-12 text-base font-bold text-emerald-700 pl-4 pr-4 bg-transparent border-2 border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/10 transition-all"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Automatically generated from faculty name (edit to customize)
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 my-8" />

            {/* Dean Term Period Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                Your Term Period
              </h2>
              <p className="text-slate-600 mt-1">
                Define when you're in office as dean of this faculty
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              {/* Start Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Term Start Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-emerald-500 pointer-events-none" />
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                    className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-emerald-500 focus:ring-emerald-500/10 transition-all focus:outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  When does your term begin?
                </p>
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Term End Date (Optional)
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-emerald-500 pointer-events-none" />
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-emerald-500 focus:ring-emerald-500/10 transition-all focus:outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  When will your term end? (Leave empty if ongoing)
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white font-semibold shadow-lg transition-all hover:shadow-xl"
              disabled={!isFormValid() || createFacultyMutation.isPending}
            >
              {createFacultyMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> Creating Faculty...
                </span>
              ) : (
                "Create Faculty"
              )}
            </Button>
          </form>
        </Card>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
          <p className="text-sm text-emerald-900">
            <span className="font-semibold">Tip:</span> Your term period helps
            the system track when you're actively serving as dean. This
            information is used for scheduling and administrative purposes.
          </p>
        </div>
      </div>
    </div>
  );
}
