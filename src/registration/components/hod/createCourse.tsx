import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BookOpen,
  Hash,
  Award,
  Clock,
  Users,
  Calendar,
  Layers,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface CourseFormData {
  courseCode: string;
  courseTitle: string;
  courseCreditUnit: number;
  courseDuration: number;
  departmentId: string;
  universityId: string;
  lecturerId: string;
  sessionsPerWeek: number;
  level: number;
  semester: string;
}

interface Lecturer {
  LecturerId: string;
  LecturerFirstName: string;
  LecturerLastName: string;
  LecturerMiddleName: string;
  LecturerEmail: string;
  LecturerProfilePic: string;
  WaitId: string;
  AdditionalMessage: string;
  Approved: boolean;
}

export function CreateCourseForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<CourseFormData>({
    courseCode: "",
    courseTitle: "",
    courseCreditUnit: 3,
    courseDuration: 1,
    departmentId: "",
    universityId: "",
    lecturerId: "",
    sessionsPerWeek: 2,
    level: 100,
    semester: "",
  });

  // Load IDs from localStorage
  useEffect(() => {
    const storedUniversityId = localStorage.getItem("universityId");
    const storedDepartmentId = localStorage.getItem("departmentId");

    if (storedUniversityId && storedDepartmentId) {
      setFormData((prev) => ({
        ...prev,
        universityId: storedUniversityId,
        departmentId: storedDepartmentId,
      }));
    } else {
      toast.error(
        "University or Department not found. Please ensure you're properly logged in."
      );
    }
  }, []);

  // Fetch approved lecturers
  const { data: lecturers = [], isLoading: loadingLecturers } = useQuery({
    queryKey: ["approved-lecturers", formData.departmentId],
    queryFn: async () => {
      try {
        const res = await apiClient.get<{
          Message: string;
          Data: Lecturer[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(
          `${api_base_url}/api/v1/university/department/lecturers?deptId=${formData.departmentId}`
        );
        return res.Data || [];
      } catch {
        toast.error("Failed to load lecturers");
        return [];
      }
    },
    enabled: !!formData.departmentId,
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: CourseFormData) => {
      console.log("course form data", data);
      return apiClient.post(`${api_base_url}/api/v1/course/create`, data);
    },
    onSuccess: () => {
      toast.success("Course created successfully!");
      // Reset form
      setFormData((prev) => ({
        courseCode: "",
        courseTitle: "",
        courseCreditUnit: 3,
        courseDuration: 1,
        departmentId: prev.departmentId,
        universityId: prev.universityId,
        lecturerId: "",
        sessionsPerWeek: 2,
        level: 100,
        semester: "",
      }));
      setStep(1);
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (
      [
        "courseCreditUnit",
        "courseDuration",
        "sessionsPerWeek",
        "level",
      ].includes(name)
    ) {
      setFormData((prev) => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const isStep1Valid = () => {
    return (
      formData.courseCode &&
      formData.courseTitle &&
      formData.courseCreditUnit > 0
    );
  };

  const isStep2Valid = () => {
    return formData.courseDuration > 0 && formData.sessionsPerWeek > 0;
  };

  const isStep3Valid = () => {
    return formData.level > 0 && formData.semester;
  };

  const handleNext = () => {
    if (step === 1 && isStep1Valid()) {
      setStep(2);
    } else if (step === 2 && isStep2Valid()) {
      setStep(3);
    } else {
      toast.error("Please fill all required fields");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isStep1Valid() && isStep2Valid() && isStep3Valid()) {
      // Transform level before sending: 100 -> 1, 200 -> 2, etc.
      const transformedData = {
        ...formData,
        level: formData.level / 100, // This converts 100 to 1, 200 to 2, etc.
      };

      createCourseMutation.mutate(transformedData);
    } else {
      toast.error("Please fill all required fields");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-600 to-orange-500 flex items-center justify-center shadow-xl">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-900 to-orange-600 bg-clip-text text-transparent">
                Create Course
              </h1>
              <p className="text-slate-600">
                Build a comprehensive course structure for your department
              </p>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    step >= s
                      ? "bg-gradient-to-br from-amber-600 to-orange-500 text-white shadow-lg"
                      : "bg-slate-200 text-slate-400"
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-24 h-1 ${
                      step > s ? "bg-amber-500" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-32 mt-3">
            <span
              className={`text-xs font-medium ${
                step >= 1 ? "text-amber-600" : "text-slate-400"
              }`}
            >
              Course Info
            </span>
            <span
              className={`text-xs font-medium ${
                step >= 2 ? "text-amber-600" : "text-slate-400"
              }`}
            >
              Schedule
            </span>
            <span
              className={`text-xs font-medium ${
                step >= 3 ? "text-amber-600" : "text-slate-400"
              }`}
            >
              Level & Term
            </span>
          </div>
        </div>

        {/* Main Card */}
        <Card className="border-0 shadow-2xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-10">
            {/* Step 1: Course Information */}
            {step === 1 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Course Information
                  </h2>
                  <p className="text-slate-600">
                    Define the core details of your course
                  </p>
                </div>

                {/* Course Code */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Course Code
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                    <Input
                      type="text"
                      name="courseCode"
                      value={formData.courseCode}
                      onChange={handleInputChange}
                      placeholder="e.g., CSC301"
                      className="h-12 text-base pl-12 pr-4 border-2 border-slate-200 focus:border-amber-500 focus:ring-amber-500/10 transition-all uppercase"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Unique identifier for the course
                  </p>
                </div>

                {/* Course Title */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Course Title
                  </label>
                  <div className="relative">
                    <Input
                      type="text"
                      name="courseTitle"
                      value={formData.courseTitle}
                      onChange={handleInputChange}
                      placeholder="e.g., Data Structures and Algorithms"
                      className="h-12 text-base pl-4 pr-12 border-2 border-slate-200 focus:border-amber-500 focus:ring-amber-500/10 transition-all"
                    />
                    {formData.courseTitle && (
                      <Sparkles className="absolute right-4 top-3.5 w-5 h-5 text-amber-500" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Full descriptive name of the course
                  </p>
                </div>

                {/* Credit Units */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Credit Units
                  </label>
                  <div className="relative">
                    <Award className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                    <input
                      type="number"
                      name="courseCreditUnit"
                      value={formData.courseCreditUnit}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                      className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Academic weight of the course (1-10)
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Schedule Details */}
            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Schedule Configuration
                  </h2>
                  <p className="text-slate-600">
                    Set up the weekly schedule for this course
                  </p>
                </div>

                {/* Course Duration */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Course Duration (hours per session)
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                    <input
                      type="number"
                      name="courseDuration"
                      value={formData.courseDuration}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                      step="15"
                      className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    How long is each class session? (1-6 hours)
                  </p>
                </div>

                {/* Sessions Per Week */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Sessions Per Week
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none" />
                    <input
                      type="number"
                      name="sessionsPerWeek"
                      value={formData.sessionsPerWeek}
                      onChange={handleInputChange}
                      min="1"
                      max="7"
                      className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    How many times per week does this course meet? (1-7)
                  </p>
                </div>

                {/* Lecturer Selection */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Assign Lecturer (Course Coordinator)
                  </label>
                  <div className="relative">
                    <Users className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none z-10" />
                    <select
                      name="lecturerId"
                      value={formData.lecturerId}
                      onChange={handleInputChange}
                      disabled={loadingLecturers}
                      className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none appearance-none bg-white"
                    >
                      <option value="">Select a lecturer</option>
                      {lecturers.map((lecturer) => (
                        <option
                          key={lecturer.LecturerId}
                          value={lecturer.LecturerId}
                        >
                          {lecturer.LecturerFirstName}{" "}
                          {lecturer.LecturerLastName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    {loadingLecturers
                      ? "Loading lecturers..."
                      : "Choose an approved lecturer for this course"}
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Level & Semester */}
            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Academic Level & Term
                  </h2>
                  <p className="text-slate-600">
                    Specify the academic level and semester
                  </p>
                </div>

                {/* Level */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Academic Level
                  </label>
                  <div className="relative">
                    <Layers className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none z-10" />
                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleInputChange}
                      className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-amber-500 focus:ring-amber-500/10 transition-all focus:outline-none appearance-none bg-white"
                    >
                      <option value={100}>100 Level (Year 1)</option>
                      <option value={200}>200 Level (Year 2)</option>
                      <option value={300}>300 Level (Year 3)</option>
                      <option value={400}>400 Level (Year 4)</option>
                      <option value={500}>500 Level (Year 5)</option>
                      <option value={600}>500 Level (Year 6)</option>
                    </select>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Which academic year is this course for?
                  </p>
                </div>

                {/* Semester */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Semester
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, semester: "First" }))
                      }
                      className={`h-14 rounded-lg font-semibold transition-all ${
                        formData.semester === "First"
                          ? "bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-lg"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      First Semester
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, semester: "Second" }))
                      }
                      className={`h-14 rounded-lg font-semibold transition-all ${
                        formData.semester === "Second"
                          ? "bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-lg"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      Second Semester
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Which semester will this course be offered?
                  </p>
                </div>

                {/* Course Summary */}
                <div className="mt-8 p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl">
                  <h3 className="font-bold text-amber-900 mb-4">
                    Course Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600">Code:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.courseCode}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Credit Units:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.courseCreditUnit}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Duration:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.courseDuration} mins
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Per Week:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.sessionsPerWeek}x
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Level:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.level}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Semester:</span>
                      <span className="ml-2 font-semibold text-slate-900 capitalize">
                        {formData.semester}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-10">
              {step > 1 && (
                <Button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  variant="outline"
                  className="h-12 px-8 border-2 border-amber-300 text-amber-700 hover:bg-amber-50"
                >
                  Previous
                </Button>
              )}
              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="ml-auto h-12 px-8 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-semibold shadow-lg"
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="ml-auto h-12 px-8 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-semibold shadow-lg"
                  disabled={createCourseMutation.isPending}
                >
                  {createCourseMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span> Creating
                      Course...
                    </span>
                  ) : (
                    "Create Course"
                  )}
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
