import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MapPin,
  BookOpen,
  Trash2,
  Check,
  Building2,
  Users,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface Course {
  CourseID: string;
  CourseCode: string;
  CourseTitle: string;
  CourseCreditUnit: number;
  CourseDuration: number;
  Level: number;
  Semester: string;
  SessionsPerWeek: number;
  DepartmentID: string;
  UniversityID: string;
  LecturerID: string;
}

interface Venue {
  venueType: string;
  VenueID: string;
  VenueName: string;
  Capacity: number;
  Location: { String: string; Valid: boolean };
}

interface CourseVenue {
  VenueID: string;
  VenueName: string;
  Capacity: number;
}

export function CourseVenuesManager() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedVenueIds, setSelectedVenueIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [venueSearchQuery, setVenueSearchQuery] = useState("");
  const [universityId, setUniversityId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");

  const initializedCourseRef = useRef<string | null>(null);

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

  // Fetch all courses for the department
  const { data: courses = [], isLoading: loadingCourses } = useQuery({
    queryKey: ["department-courses", departmentId, universityId],
    queryFn: async () => {
      const res = await apiClient.post<{
        Message: string;
        Data: Course[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(`${api_base_url}/api/v1/course/department/all`, {
        departmentId,
        universityId,
      });
      return res.Data || [];
    },
    enabled: !!departmentId && !!universityId,
  });

  // Fetch all available venues
  const { data: venues = [], isLoading: loadingVenues } = useQuery({
    queryKey: ["department-venues", departmentId, universityId],
    queryFn: async () => {
      const res = await apiClient.get<{
        Message: string;
        Data: Venue[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(`${api_base_url}/api/v1/university/venues?uniId=${universityId}`);
      return res.Data || [];
    },
    enabled: !!departmentId && !!universityId,
  });

  // Fetch existing venue assignments for selected course
  const { data: existingVenues = [] } = useQuery({
    queryKey: ["course-venues", selectedCourse?.CourseID],
    queryFn: async () => {
      if (!selectedCourse) return [];
      const res = await apiClient.get<{
        Message: string;
        Data: CourseVenue[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(
        `${api_base_url}/api/v1/course/possiblevenues?courseId=${selectedCourse.CourseID}`
      );
      return res.Data || [];
    },
    enabled: !!selectedCourse,
  });

  useEffect(() => {
    if (
      selectedCourse &&
      selectedCourse.CourseID !== initializedCourseRef.current
    ) {
      // New course selected, initialize with existing venues
      if (existingVenues.length > 0) {
        setSelectedVenueIds(existingVenues.map((v) => v.VenueID));
      } else {
        setSelectedVenueIds([]);
      }
      initializedCourseRef.current = selectedCourse.CourseID;
    }
  }, [selectedCourse, existingVenues]);

  // Save course venues mutation
  const saveVenuesMutation = useMutation({
    mutationFn: async (data: {
      courseId: string;
      universityId: string;
      venues: string[];
    }) => {
      return apiClient.post(
        `${api_base_url}/api/v1/course/create/possiblevenues`,
        data
      );
    },
    onSuccess: () => {
      toast.success("Course venues updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["course-venues"] });
    },
    onError: (error: Error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  // Delete venue assignment mutation
  const deleteVenueMutation = useMutation({
    mutationFn: async (data: { courseId: string; venueId: string }) => {
      return apiClient.delete(
        `${api_base_url}/api/v1/course/possiblevenue?courseId=${data.courseId}&venueId=${data.venueId}`
      );
    },
    onSuccess: () => {
      toast.success("Venue removed successfully!");
      queryClient.invalidateQueries({ queryKey: ["course-venues"] });
      // Update local state
      setSelectedVenueIds((prev) =>
        prev.filter((id) => id !== deleteVenueMutation.variables?.venueId)
      );
    },
    onError: (error: Error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleCourseSelect = (course: Course) => {
    setSelectedCourse(course);
    initializedCourseRef.current = null;
  };

  const toggleVenueSelection = (venueId: string) => {
    setSelectedVenueIds((prev) =>
      prev.includes(venueId)
        ? prev.filter((id) => id !== venueId)
        : [...prev, venueId]
    );
  };

  const handleSaveVenues = () => {
    if (!selectedCourse) return;

    saveVenuesMutation.mutate({
      courseId: selectedCourse.CourseID,
      universityId,
      venues: selectedVenueIds,
    });
  };

  const handleDeleteVenue = (venueId: string) => {
    if (!selectedCourse) return;

    deleteVenueMutation.mutate({
      courseId: selectedCourse.CourseID,
      venueId,
    });
  };

  const filteredCourses = courses.filter(
    (course) =>
      course.CourseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.CourseTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredVenues = venues.filter((venue) =>
    venue.VenueName.toLowerCase().includes(venueSearchQuery.toLowerCase())
  );

  const selectedVenuesData = venues.filter((v) =>
    selectedVenueIds.includes(v.VenueID)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-600 to-orange-500 flex items-center justify-center shadow-xl">
              <MapPin className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-900 to-orange-600 bg-clip-text text-transparent">
                Course Venues Manager
              </h1>
              <p className="text-slate-600">
                Assign and manage venues for your department courses
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel: Course List */}
          <Card className="border-0 shadow-2xl p-8 bg-white">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6 text-amber-600" />
              <h2 className="text-2xl font-bold text-slate-900">
                Select Course
              </h2>
            </div>

            {/* Search */}
            <div className="mb-6">
              <Input
                type="text"
                placeholder="Search courses by code or title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 border-2 border-slate-200 focus:border-amber-500"
              />
            </div>

            {/* Course List */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {loadingCourses ? (
                <div className="text-center py-8 text-slate-500">
                  Loading courses...
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  No courses found
                </div>
              ) : (
                filteredCourses.map((course) => (
                  <button
                    key={course.CourseID}
                    onClick={() => handleCourseSelect(course)}
                    className={`w-full text-left p-5 rounded-xl transition-all border-2 ${
                      selectedCourse?.CourseID === course.CourseID
                        ? "bg-gradient-to-r from-amber-600 to-orange-500 text-white border-amber-600 shadow-lg"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-amber-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`font-bold text-sm ${
                              selectedCourse?.CourseID === course.CourseID
                                ? "text-white"
                                : "text-amber-700"
                            }`}
                          >
                            {course.CourseCode}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              selectedCourse?.CourseID === course.CourseID
                                ? "bg-white/20 text-white"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            Level {course.Level}
                          </span>
                        </div>
                        <p
                          className={`text-sm font-medium mb-2 ${
                            selectedCourse?.CourseID === course.CourseID
                              ? "text-white"
                              : "text-slate-900"
                          }`}
                        >
                          {course.CourseTitle}
                        </p>
                        <div
                          className={`flex items-center gap-4 text-xs ${
                            selectedCourse?.CourseID === course.CourseID
                              ? "text-white/80"
                              : "text-slate-500"
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {course.CourseDuration}min
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {course.SessionsPerWeek}x/week
                          </span>
                          <span className="capitalize">{course.Semester}</span>
                        </div>
                      </div>
                      {selectedCourse?.CourseID === course.CourseID && (
                        <Check className="w-5 h-5 text-white" />
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>

          {/* Right Panel: Venue Selection */}
          <Card className="border-0 shadow-2xl p-8 bg-white">
            {!selectedCourse ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-20">
                <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mb-4">
                  <MapPin className="w-10 h-10 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  Select a Course
                </h3>
                <p className="text-slate-500">
                  Choose a course from the left to manage its venues
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-6 h-6 text-amber-600" />
                    <h2 className="text-2xl font-bold text-slate-900">
                      Assign Venues
                    </h2>
                  </div>
                  <Button
                    onClick={handleSaveVenues}
                    disabled={
                      saveVenuesMutation.isPending ||
                      selectedVenueIds.length === 0
                    }
                    className="bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white"
                  >
                    {saveVenuesMutation.isPending ? "Saving..." : "Save Venues"}
                  </Button>
                </div>

                {/* Selected Course Info */}
                <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span className="font-bold text-amber-900">
                      {selectedCourse.CourseCode}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">
                    {selectedCourse.CourseTitle}
                  </p>
                </div>

                {/* Currently Assigned Venues */}
                {selectedVenuesData.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">
                      Currently Assigned ({selectedVenuesData.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedVenuesData.map((venue) => (
                        <div
                          key={venue.VenueID}
                          className="flex items-center justify-between p-3 bg-green-50 border-2 border-green-200 rounded-lg"
                        >
                          <div className="flex-1">
                            <p className="font-semibold text-green-900 text-sm">
                              {venue.VenueName}
                            </p>
                            <p className="text-xs text-green-700">
                              Capacity: {venue.Capacity} • {venue.venueType}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteVenue(venue.VenueID)}
                            disabled={deleteVenueMutation.isPending}
                            className="ml-2 p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Venue Search */}
                <div className="mb-4">
                  <Input
                    type="text"
                    placeholder="Search available venues..."
                    value={venueSearchQuery}
                    onChange={(e) => setVenueSearchQuery(e.target.value)}
                    className="h-12 border-2 border-slate-200 focus:border-amber-500"
                  />
                </div>

                {/* Available Venues */}
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {loadingVenues ? (
                    <div className="text-center py-8 text-slate-500">
                      Loading venues...
                    </div>
                  ) : filteredVenues.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      No venues found
                    </div>
                  ) : (
                    filteredVenues.map((venue) => {
                      const isSelected = selectedVenueIds.includes(
                        venue.VenueID
                      );
                      return (
                        <button
                          key={venue.VenueID}
                          onClick={() => toggleVenueSelection(venue.VenueID)}
                          className={`w-full text-left p-4 rounded-lg transition-all border-2 ${
                            isSelected
                              ? "bg-amber-50 border-amber-400 shadow-md"
                              : "bg-white border-slate-200 hover:border-amber-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <MapPin
                                  className={`w-4 h-4 ${
                                    isSelected
                                      ? "text-amber-600"
                                      : "text-slate-400"
                                  }`}
                                />
                                <p className="font-semibold text-slate-900">
                                  {venue.VenueName}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-slate-500">
                                <span>Capacity: {venue.Capacity}</span>
                                <span className="capitalize">
                                  {venue.venueType}
                                </span>
                                {venue.Location.String && (
                                  <span>{venue.Location.String}</span>
                                )}
                              </div>
                            </div>
                            {isSelected && (
                              <div className="ml-3 w-6 h-6 rounded-full bg-amber-600 flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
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
