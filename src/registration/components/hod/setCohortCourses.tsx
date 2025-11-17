import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  GraduationCap,
  BookOpen,
  Check,
  Sparkles,
  Users,
  Layers,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface Cohort {
  CohortID: string;
  CohortName: string;
  CohortLevel: number;
  CohortDepartmentID: string;
  CohortFacultyID: string;
  CohortUniversityID: string;
}
interface CourseForCohort {
  CourseID: string;
  CourseTitle: string;
  CourseCreditUnit: number;
  CourseDuration: number;
}
interface Course {
  CourseID: string;
  CourseCode: string;
  CourseTitle: string;
  CourseCreditUnit: number;
  CourseDuration: number;
  SessionsPerWeek: number;
  Level: number;
  Semester: number;
}

export function CohortCoursesManager() {
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [cohortSearchQuery, setCohortSearchQuery] = useState("");
  const [courseSearchQuery, setCourseSearchQuery] = useState("");
  const [universityId, setUniversityId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");

  const initializedCohortRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  // Load IDs from localStorage
  useEffect(() => {
    const storedUniversityId = localStorage.getItem("universityId");
    const storedDepartmentId = localStorage.getItem("departmentId");

    if (storedUniversityId && storedDepartmentId) {
      setUniversityId(storedUniversityId);
      setDepartmentId(storedDepartmentId);
    } else {
      toast.error(
        "University or Department not found. Please ensure you're properly logged in."
      );
    }
  }, []);

  // Fetch all cohorts for the department
  const { data: cohorts = [], isLoading: loadingCohorts } = useQuery({
    queryKey: ["department-cohorts", departmentId, universityId],
    queryFn: async () => {
      const res = await apiClient.get<{
        Message: string;
        Data: Cohort[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(
        `${api_base_url}/api/v1/university/department/cohorts?deptId=${departmentId}`
      );
      return res.Data || [];
    },
    enabled: !!departmentId && !!universityId,
  });

  // Fetch all courses for the department
  const { data: courses = [], isLoading: loadingCourses } = useQuery({
    queryKey: ["department-courses", departmentId, universityId],
    queryFn: async () => {
      const res = await apiClient.get<{
        Message: string;
        Data: Course[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(`${api_base_url}/api/v1/course/all?uniId=${universityId}`);
      return res.Data || [];
    },
    enabled: !!departmentId && !!universityId,
  });

  // Fetch existing course assignments for selected cohort
  const { data: existingCourses = [] } = useQuery({
    queryKey: ["cohort-courses", selectedCohort?.CohortID],
    queryFn: async () => {
      if (!selectedCohort) return [];
      const res = await apiClient.get<{
        Message: string;
        Data: CourseForCohort[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(
        `${api_base_url}/api/v1/course/cohort?cohortId=${selectedCohort.CohortID}`
      );
      return res.Data || [];
    },
    enabled: !!selectedCohort,
  });

  useEffect(() => {
    if (
      selectedCohort &&
      selectedCohort.CohortID !== initializedCohortRef.current
    ) {
      if (existingCourses.length > 0) {
        setSelectedCourseIds(existingCourses.map((c) => c.CourseID));
      } else {
        setSelectedCourseIds([]);
      }
      initializedCohortRef.current = selectedCohort.CohortID;
    }
  }, [selectedCohort, existingCourses]);

  // Save cohort courses mutation
  const saveCoursesMutation = useMutation({
    mutationFn: async (data: {
      universityId: string;
      cohortId: string;
      courses: string[];
    }) => {
      return apiClient.post(`${api_base_url}/api/v1/course/cohort`, {
        universityId: data.universityId,
        cohortId: data.cohortId,
        courses: data.courses,
      });
    },
    onSuccess: () => {
      toast.success("Cohort courses updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["cohort-courses"] });
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleCohortSelect = (cohort: Cohort) => {
    setSelectedCohort(cohort);
    initializedCohortRef.current = null;
  };

  const toggleCourseSelection = (courseId: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSaveCourses = () => {
    if (!selectedCohort) return;

    saveCoursesMutation.mutate({
      universityId,
      cohortId: selectedCohort.CohortID,
      courses: selectedCourseIds,
    });
  };

  const filteredCohorts = cohorts.filter(
    (cohort) =>
      cohort.CohortName.toLowerCase().includes(
        cohortSearchQuery.toLowerCase()
      ) || cohort.CohortLevel.toString().includes(cohortSearchQuery)
  );

  const filteredCourses = courses.filter(
    (course) =>
      course.CourseCode.toLowerCase().includes(
        courseSearchQuery.toLowerCase()
      ) ||
      course.CourseTitle.toLowerCase().includes(courseSearchQuery.toLowerCase())
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const selectedCoursesData = courses.filter((c) =>
    selectedCourseIds.includes(c.CourseID)
  );

  const getLevelLabel = (level: number) => {
    return `${level}L`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-600 via-orange-500 to-amber-700 flex items-center justify-center shadow-2xl">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black bg-gradient-to-r from-amber-900 via-orange-600 to-amber-800 bg-clip-text text-transparent">
                Cohort Courses
              </h1>
              <p className="text-slate-600 text-lg mt-1">
                Assign courses to student cohorts for the academic year
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel: Cohort List */}
          <Card className="border-0 shadow-2xl p-8 bg-white/90 backdrop-blur">
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-7 h-7 text-amber-600" />
              <h2 className="text-3xl font-bold text-slate-900">
                Select Cohort
              </h2>
            </div>

            {/* Cohort Search */}
            <div className="mb-6 relative">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none z-10" />
              <Input
                type="text"
                placeholder="Search cohorts by name or level..."
                value={cohortSearchQuery}
                onChange={(e) => setCohortSearchQuery(e.target.value)}
                className="h-12 pl-12 border-2 border-slate-200 focus:border-amber-500 text-base"
              />
            </div>

            {/* Cohort List */}
            <div className="space-y-3 max-h-[650px] overflow-y-auto pr-2">
              {loadingCohorts ? (
                <div className="text-center py-12 text-slate-500">
                  <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
                  Loading cohorts...
                </div>
              ) : filteredCohorts.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <GraduationCap className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  No cohorts found
                </div>
              ) : (
                filteredCohorts.map((cohort) => (
                  <button
                    key={cohort.CohortID}
                    onClick={() => handleCohortSelect(cohort)}
                    className={`w-full text-left p-6 rounded-2xl transition-all duration-300 border-3 group ${
                      selectedCohort?.CohortID === cohort.CohortID
                        ? "bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 text-white border-amber-700 shadow-2xl scale-[1.02]"
                        : "bg-gradient-to-r from-white to-amber-50 border-amber-200 hover:border-amber-400 hover:shadow-xl"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${
                              selectedCohort?.CohortID === cohort.CohortID
                                ? "bg-white/20 text-white"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {getLevelLabel(cohort.CohortLevel)}
                          </div>
                          <div>
                            <p
                              className={`font-bold text-lg ${
                                selectedCohort?.CohortID === cohort.CohortID
                                  ? "text-white"
                                  : "text-slate-900"
                              }`}
                            >
                              {cohort.CohortName}
                            </p>
                            <p
                              className={`text-sm ${
                                selectedCohort?.CohortID === cohort.CohortID
                                  ? "text-white/80"
                                  : "text-slate-500"
                              }`}
                            >
                              Level {cohort.CohortLevel}
                            </p>
                          </div>
                        </div>
                      </div>
                      {selectedCohort?.CohortID === cohort.CohortID && (
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-lg">
                          <Check className="w-5 h-5 text-amber-600" />
                        </div>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>

          {/* Right Panel: Course Selection */}
          <Card className="border-0 shadow-2xl p-8 bg-white/90 backdrop-blur">
            {!selectedCohort ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-24">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center mb-6">
                  <BookOpen className="w-12 h-12 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  Select a Cohort
                </h3>
                <p className="text-slate-500 text-lg">
                  Choose a cohort from the left to assign courses
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-7 h-7 text-amber-600" />
                    <h2 className="text-3xl font-bold text-slate-900">
                      Assign Courses
                    </h2>
                  </div>
                  <Button
                    onClick={handleSaveCourses}
                    disabled={
                      saveCoursesMutation.isPending ||
                      selectedCourseIds.length === 0
                    }
                    className="bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white px-6 h-12 text-base shadow-lg"
                  >
                    {saveCoursesMutation.isPending
                      ? "Saving..."
                      : "Save Courses"}
                  </Button>
                </div>

                {/* Selected Cohort Info */}
                <div className="mb-6 p-5 bg-gradient-to-r from-amber-100 via-orange-100 to-amber-100 border-3 border-amber-300 rounded-2xl shadow-inner">
                  <div className="flex items-center gap-3 mb-2">
                    <Sparkles className="w-5 h-5 text-amber-700" />
                    <span className="font-black text-amber-900 text-lg">
                      {selectedCohort.CohortName}
                    </span>
                    <span className="px-3 py-1 bg-amber-600 text-white text-xs font-bold rounded-full">
                      {getLevelLabel(selectedCohort.CohortLevel)}
                    </span>
                  </div>
                  {selectedCourseIds.length > 0 && (
                    <p className="text-sm text-amber-800 font-medium">
                      {selectedCourseIds.length} course
                      {selectedCourseIds.length !== 1 ? "s" : ""} selected
                    </p>
                  )}
                </div>

                {/* Course Search */}
                <div className="mb-6 relative">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-amber-500 pointer-events-none z-10" />
                  <Input
                    type="text"
                    placeholder="Search courses by code or title..."
                    value={courseSearchQuery}
                    onChange={(e) => setCourseSearchQuery(e.target.value)}
                    className="h-12 pl-12 border-2 border-slate-200 focus:border-amber-500 text-base"
                  />
                </div>

                {/* Available Courses */}
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
                  {loadingCourses ? (
                    <div className="text-center py-12 text-slate-500">
                      <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
                      Loading courses...
                    </div>
                  ) : filteredCourses.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <BookOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      No courses found
                    </div>
                  ) : (
                    filteredCourses.map((course) => {
                      const isSelected = selectedCourseIds.includes(
                        course.CourseID
                      );
                      return (
                        <button
                          key={course.CourseID}
                          onClick={() => toggleCourseSelection(course.CourseID)}
                          className={`w-full text-left p-5 rounded-xl transition-all duration-300 border-2 ${
                            isSelected
                              ? "bg-gradient-to-r from-amber-100 to-orange-100 border-amber-400 shadow-lg scale-[1.01]"
                              : "bg-white border-slate-200 hover:border-amber-300 hover:bg-amber-50/50 hover:shadow-md"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span
                                  className={`font-bold text-sm px-2 py-1 rounded ${
                                    isSelected
                                      ? "bg-amber-600 text-white"
                                      : "bg-slate-100 text-amber-800"
                                  }`}
                                >
                                  {course.CourseCode}
                                </span>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    isSelected
                                      ? "bg-amber-600/20 text-amber-900"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {course.CourseCreditUnit} Units
                                </span>
                              </div>
                              <p
                                className={`text-sm font-medium mb-2 ${
                                  isSelected
                                    ? "text-slate-900"
                                    : "text-slate-700"
                                }`}
                              >
                                {course.CourseTitle}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-slate-500">
                                <span className="flex items-center gap-1">
                                  <Layers className="w-3 h-3" />
                                  Level {course.Level}
                                </span>
                                <span className="capitalize">
                                  {course.Semester} Semester
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <div className="ml-3 w-8 h-8 rounded-full bg-gradient-to-br from-amber-600 to-orange-500 flex items-center justify-center shadow-lg">
                                <Check className="w-5 h-5 text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
