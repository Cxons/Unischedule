import type React from "react";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { BookOpen, Sparkles, Calendar, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface DepartmentFormData {
  departmentName: string;
  departmentCode: string;
  universityId: string;
  facultyId: string;
  numberOfLevels: number;
  startDate: string;
  endDate: string;
}

interface CreateDepartmentResponse {
  FacultyID: string;
  DepartmentName: string;
  DepartmentCode: {
    String: string;
    Valid: boolean;
  };
  UniversityID: string;
  DepartmentID: string;
  HodId: string;
  NumberOfLevels: number;
}

export function CreateDepartmentForm() {
  const [formData, setFormData] = useState<DepartmentFormData>({
    departmentName: "",
    departmentCode: "",
    universityId: "",
    facultyId: "",
    numberOfLevels: 1,
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    const storedUniversityId = localStorage.getItem("universityId");
    const storedFacultyId = localStorage.getItem("facultyId");

    if (storedUniversityId && storedFacultyId) {
      setFormData((prev) => ({
        ...prev,
        universityId: storedUniversityId,
        facultyId: storedFacultyId,
      }));
    } else {
      toast.error(
        "University or Faculty not found. Please go back and select them."
      );
    }
  }, []);

  const generateDepartmentCode = (name: string): string => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);
  };

  const createDepartmentMutation = useMutation({
    mutationFn: async (data: DepartmentFormData) => {
      const payload = {
        departmentName: data.departmentName,
        departmentCode: data.departmentCode,
        universityId: data.universityId,
        facultyId: data.facultyId,
        numberOfLevels: data.numberOfLevels,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
      };
      const res = apiClient.post<{
        Message: string;
        Data: CreateDepartmentResponse;
        StatusCode: number;
        StatusCodeMessage: string;
      }>(`${api_base_url}/api/v1/registration/hod/department`, payload);
      const departmentId = (await res).Data.DepartmentID;
      localStorage.setItem("departmentId", departmentId);
      return res;
    },
    onSuccess: () => {
      toast.success("Department created successfully!");
      setFormData({
        departmentName: "",
        departmentCode: "",
        universityId: formData.universityId,
        facultyId: formData.facultyId,
        numberOfLevels: 1,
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
    if (name === "departmentName") {
      const generatedCode = generateDepartmentCode(value);
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        departmentCode: generatedCode,
      }));
    } else if (name === "numberOfLevels") {
      setFormData((prev) => ({
        ...prev,
        [name]: Math.max(1, Number.parseInt(value) || 1),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const isFormValid = () => {
    return (
      formData.departmentName &&
      formData.departmentCode &&
      formData.universityId &&
      formData.facultyId &&
      formData.numberOfLevels > 0 &&
      formData.startDate
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid()) {
      createDepartmentMutation.mutate(formData);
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
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-600 to-amber-500 flex items-center justify-center shadow-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Create Department
              </h1>
              <p className="text-slate-600">
                Establish a new department with academic structure
              </p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <Card className="border-0 shadow-xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8">
            {/* Department Information Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                Department Information
              </h2>
              <p className="text-slate-600 mt-1">
                Set up your department with a name and code
              </p>
            </div>

            <div className="space-y-8 mb-12">
              {/* Department Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Department Name
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    name="departmentName"
                    value={formData.departmentName}
                    onChange={handleInputChange}
                    placeholder="e.g., Department of Computer Science"
                    className="h-12 text-base pl-4 pr-12 border-2 border-slate-200 focus:border-amber-500 focus:ring-amber-500/10 transition-all"
                  />
                  {formData.departmentName && (
                    <Sparkles className="absolute right-4 top-3.5 w-5 h-5 text-amber-500" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Enter the full name of the department
                </p>
              </div>

              {/* Department Code - Auto Generated */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Department Code
                </label>
                <div className="relative">
                  <div className="absolute inset-0 rounded-md bg-gradient-to-r from-amber-50 to-amber-100 pointer-events-none" />
                  <Input
                    type="text"
                    name="departmentCode"
                    value={formData.departmentCode}
                    onChange={handleInputChange}
                    placeholder="Auto-generated abbreviation"
                    maxLength={4}
                    className="relative h-12 text-base font-bold text-amber-700 pl-4 pr-4 bg-transparent border-2 border-amber-300 focus:border-amber-500 focus:ring-amber-500/10 transition-all"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Automatically generated from department name (edit to
                  customize)
                </p>
              </div>

              {/* Number of Levels */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Number of Academic Levels
                </label>
                <div className="relative">
                  <Layers className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                  <input
                    type="number"
                    name="numberOfLevels"
                    value={formData.numberOfLevels}
                    onChange={handleInputChange}
                    min="1"
                    max="10"
                    className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  How many academic levels/years? (1-10)
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 my-8" />

            {/* HOD Term Period Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                Your Term Period
              </h2>
              <p className="text-slate-600 mt-1">
                Define when you're in office as head of this department
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              {/* Start Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Term Start Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                    className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none"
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
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none"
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
              className="w-full h-12 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white font-semibold shadow-lg transition-all hover:shadow-xl"
              disabled={!isFormValid() || createDepartmentMutation.isPending}
            >
              {createDepartmentMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> Creating
                  Department...
                </span>
              ) : (
                "Create Department"
              )}
            </Button>
          </form>
        </Card>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-900">
            <span className="font-semibold">Tip:</span> Specify the number of
            academic levels to help structure your curriculum and timetable.
            Your term period tracks when you're actively serving as department
            head.
          </p>
        </div>
      </div>
    </div>
  );
}
