import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Calendar,
  Building2,
  GraduationCap,
  MapPin,
  Clock,
  ChevronRight,
  BookOpen,
  Search,
  Layers,
} from "lucide-react";
// import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface Department {
  DepartmentID: string;
  DepartmentName: string;
  DepartmentCode: { String: string; Valid: boolean };
  NumberOfLevels: number;
}

interface Cohort {
  CohortID: string;
  CohortName: string;
  CohortLevel: number;
  CohortDepartmentID: string;
  CohortFacultyID: string;
  CohortUniversityID: string;
}

interface TimetableSession {
  Time: string;
  CourseID: string;
  VenueID: string;
  SessionID: string;
  CourseName: string;
  VenueName: string;
}

type TimetableData = Record<string, TimetableSession[]>;

export function TimetableViewer() {
  const [universityId, setUniversityId] = useState<string>("");
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [departmentSearch, setDepartmentSearch] = useState("");

  // Load university ID from localStorage
  useEffect(() => {
    const storedUniversityId = localStorage.getItem("universityId");
    if (storedUniversityId) {
      setUniversityId(storedUniversityId);
    } else {
      toast.error("University ID not found. Please log in again.");
    }
  }, []);

  // Fetch all departments
  const { data: departments = [], isLoading: loadingDepartments } = useQuery({
    queryKey: ["departments", universityId],
    queryFn: async () => {
      const res = await apiClient.get<{
        Message: string;
        Data: Department[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(
        `${api_base_url}/api/v1/university/all/departments?uniId=${universityId}`
      );
      return res.Data || [];
    },
    enabled: !!universityId,
  });

  // Fetch cohorts for selected department
  const { data: cohorts = [], isLoading: loadingCohorts } = useQuery({
    queryKey: [
      "department-cohorts",
      selectedDepartment?.DepartmentID,
      universityId,
    ],
    queryFn: async () => {
      if (!selectedDepartment) return [];
      const res = await apiClient.get<{
        Message: string;
        Data: Cohort[];
        StatusCode: number;
        StatusCodeMessage: string;
      }>(
        `${api_base_url}/api/v1/university/department/cohorts?deptId=${selectedDepartment.DepartmentID}`
      );
      return res.Data || [];
    },
    enabled: !!selectedDepartment && !!universityId,
  });

  // Fetch timetable for selected cohort
  const { data: timetableData, isLoading: loadingTimetable } = useQuery({
    queryKey: ["cohort-timetable", selectedCohort?.CohortID],
    queryFn: async () => {
      if (!selectedCohort) return null;
      const res = await apiClient.get<{
        Message: string;
        Data: TimetableData;
        StatusCode: number;
        StatusCodeMessage: string;
      }>(
        `${api_base_url}/api/v1/timetable/cohort?cohortId=${selectedCohort.CohortID}&uniId=${universityId}`
      );
      return res.Data || [];
    },
    enabled: !!selectedCohort,
  });

  const filteredDepartments = departments.filter((dept) =>
    dept.DepartmentName.toLowerCase().includes(departmentSearch.toLowerCase())
  );

  const handleDepartmentSelect = (dept: Department) => {
    setSelectedDepartment(dept);
    setSelectedCohort(null);
  };

  const handleBackToDepartments = () => {
    setSelectedDepartment(null);
    setSelectedCohort(null);
  };

  const handleBackToCohorts = () => {
    setSelectedCohort(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-2xl">
              <Calendar className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black bg-gradient-to-r from-blue-900 via-indigo-600 to-purple-900 bg-clip-text text-transparent">
                View Timetables
              </h1>
              <p className="text-slate-600 text-lg mt-1">
                Browse department timetables by cohort
              </p>
            </div>
          </div>

          {/* Breadcrumb */}
          {(selectedDepartment || selectedCohort) && (
            <div className="flex items-center gap-2 text-sm text-slate-600 mt-4">
              <button
                onClick={handleBackToDepartments}
                className="hover:text-blue-600 transition-colors"
              >
                Departments
              </button>
              {selectedDepartment && (
                <>
                  <ChevronRight className="w-4 h-4" />
                  <button
                    onClick={handleBackToCohorts}
                    className={
                      selectedCohort
                        ? "hover:text-blue-600 transition-colors"
                        : "text-blue-600 font-medium"
                    }
                  >
                    {selectedDepartment.DepartmentName}
                  </button>
                </>
              )}
              {selectedCohort && (
                <>
                  <ChevronRight className="w-4 h-4" />
                  <span className="text-blue-600 font-medium">
                    {selectedCohort.CohortName}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Department Selection View */}
        {!selectedDepartment && (
          <Card className="border-0 shadow-2xl p-8 bg-white/90 backdrop-blur">
            <div className="flex items-center gap-3 mb-6">
              <Building2 className="w-7 h-7 text-blue-600" />
              <h2 className="text-3xl font-bold text-slate-900">
                Select Department
              </h2>
            </div>

            {/* Search */}
            <div className="mb-6 relative">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-blue-500 pointer-events-none z-10" />
              <Input
                type="text"
                placeholder="Search departments..."
                value={departmentSearch}
                onChange={(e) => setDepartmentSearch(e.target.value)}
                className="h-12 pl-12 border-2 border-slate-200 focus:border-blue-500 text-base"
              />
            </div>

            {/* Department Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loadingDepartments ? (
                <div className="col-span-full text-center py-12 text-slate-500">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
                  Loading departments...
                </div>
              ) : filteredDepartments.length === 0 ? (
                <div className="col-span-full text-center py-12 text-slate-500">
                  <Building2 className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  No departments found
                </div>
              ) : (
                filteredDepartments.map((dept) => (
                  <button
                    key={dept.DepartmentID}
                    onClick={() => handleDepartmentSelect(dept)}
                    className="p-6 rounded-2xl bg-gradient-to-br from-white to-blue-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 text-left group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 mb-1">
                      {dept.DepartmentName}
                    </h3>
                    <p className="text-sm text-slate-500 mb-2">
                      {dept.DepartmentCode.String}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-blue-600">
                      <Layers className="w-4 h-4" />
                      <span>{dept.NumberOfLevels} Levels</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>
        )}

        {/* Cohort Selection View */}
        {selectedDepartment && !selectedCohort && (
          <Card className="border-0 shadow-2xl p-8 bg-white/90 backdrop-blur">
            <div className="flex items-center gap-3 mb-6">
              <GraduationCap className="w-7 h-7 text-indigo-600" />
              <h2 className="text-3xl font-bold text-slate-900">
                Select Cohort
              </h2>
            </div>

            {/* Cohort Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {loadingCohorts ? (
                <div className="col-span-full text-center py-12 text-slate-500">
                  <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
                  Loading cohorts...
                </div>
              ) : cohorts.length === 0 ? (
                <div className="col-span-full text-center py-12 text-slate-500">
                  <GraduationCap className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  No cohorts found
                </div>
              ) : (
                cohorts.map((cohort) => (
                  <button
                    key={cohort.CohortID}
                    onClick={() => setSelectedCohort(cohort)}
                    className="p-6 rounded-2xl bg-gradient-to-br from-white to-indigo-50 border-2 border-indigo-200 hover:border-indigo-400 hover:shadow-xl transition-all duration-300 text-left group"
                  >
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-2xl font-black text-white">
                        {cohort.CohortLevel}L
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 mb-1">
                      {cohort.CohortName}
                    </h3>
                    <p className="text-sm text-indigo-600">
                      Level {cohort.CohortLevel}
                    </p>
                  </button>
                ))
              )}
            </div>
          </Card>
        )}

        {/* Timetable View */}
        {selectedCohort && (
          <div className="space-y-6">
            {loadingTimetable ? (
              <Card className="border-0 shadow-2xl p-12 bg-white/90 backdrop-blur text-center">
                <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-slate-500 text-lg">Loading timetable...</p>
              </Card>
            ) : !timetableData || Object.keys(timetableData).length === 0 ? (
              <Card className="border-0 shadow-2xl p-12 bg-white/90 backdrop-blur text-center">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 text-lg">
                  No timetable data available
                </p>
              </Card>
            ) : (
              <TimetableGrid
                timetableData={timetableData}
                cohortName={selectedCohort.CohortName}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Fancy Timetable Grid Component
function TimetableGrid({
  timetableData,
  cohortName,
}: {
  timetableData: TimetableData;
  cohortName: string;
}) {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  // Get all unique time slots across all days and sort them
  const getAllTimeSlots = () => {
    const timeSet = new Set<string>();
    Object.values(timetableData).forEach((sessions) => {
      sessions.forEach((session) => timeSet.add(session.Time));
    });
    return Array.from(timeSet).sort();
  };

  const timeSlots = getAllTimeSlots();

  // Helper function to find session for a specific day and time
  const getSessionForDayAndTime = (
    day: string,
    time: string
  ): TimetableSession | null => {
    const daySessions = timetableData[day] || [];
    return daySessions.find((session) => session.Time === time) || null;
  };

  return (
    <div className="space-y-6">
      {/* Cohort Header */}
      <Card className="border-0 shadow-2xl p-6 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black mb-2">{cohortName} Timetable</h2>
            <p className="text-purple-100">Weekly Schedule Grid</p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Calendar className="w-8 h-8" />
          </div>
        </div>
      </Card>

      {/* Grid Container */}
      <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur overflow-x-auto">
        <div className="p-4">
          {timeSlots.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 text-lg">
                No timetable data available
              </p>
            </div>
          ) : (
            <div className="min-w-max">
              {/* Grid Table */}
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `180px repeat(${timeSlots.length}, 280px)`,
                }}
              >
                {/* Header Row - Empty corner cell + Time slots */}
                <div className="sticky left-0 z-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl p-4 flex items-center justify-center border-2 border-slate-300">
                  <Clock className="w-6 h-6 text-slate-600" />
                </div>
                {timeSlots.map((time) => (
                  <div
                    key={time}
                    className="bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 rounded-xl p-4 text-white shadow-lg"
                  >
                    <div className="flex flex-col items-center justify-center h-full">
                      <Clock className="w-5 h-5 mb-2 opacity-80" />
                      <span className="text-sm font-black tracking-wide">
                        {time}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Data Rows - Day label + Sessions */}
                {days.map((day) => (
                  <>
                    {/* Day Label (Sticky) */}
                    <div
                      key={`${day}-label`}
                      className="sticky left-0 z-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl p-4 flex items-center justify-center text-white shadow-lg"
                    >
                      <span className="text-base font-black tracking-wide">
                        {day}
                      </span>
                    </div>

                    {/* Session Cells */}
                    {timeSlots.map((time) => {
                      const session = getSessionForDayAndTime(day, time);

                      return (
                        <div
                          key={`${day}-${time}`}
                          className={`rounded-xl p-4 min-h-[140px] transition-all duration-300 ${
                            session
                              ? "bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 border-2 border-indigo-300 hover:border-indigo-500 hover:shadow-xl cursor-pointer group"
                              : "bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200"
                          }`}
                        >
                          {session && !session?.VenueID.startsWith("000") ? (
                            <div className="h-full flex flex-col justify-between">
                              {/* Course Name */}
                              <div className="mb-3">
                                <h4 className="font-bold text-slate-900 text-sm mb-1 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                  {session.CourseName}
                                </h4>
                                <p className="text-xs text-indigo-600 font-medium truncate">
                                  {session.CourseID.substring(0, 8)}...
                                </p>
                              </div>

                              {/* Venue */}
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-indigo-200 group-hover:border-indigo-400 transition-colors">
                                  <MapPin className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs text-slate-500 mb-0.5">
                                      Venue
                                    </p>
                                    <p className="font-bold text-slate-900 text-xs truncate">
                                      {session.VenueName}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-purple-200 group-hover:border-purple-400 transition-colors">
                                  <BookOpen className="w-4 h-4 text-purple-600 flex-shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs text-slate-500 mb-0.5">
                                      Session ID
                                    </p>
                                    <p className="font-bold text-slate-900 text-xs truncate">
                                      {session.SessionID.substring(0, 8)}...
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center">
                              <div className="text-center text-slate-400">
                                <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-slate-200 flex items-center justify-center">
                                  <span className="text-xl">-</span>
                                </div>
                                <p className="text-xs">No Class</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </>
                ))}
              </div>

              {/* Legend */}
              <div className="mt-6 flex items-center justify-center gap-6 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-indigo-300"></div>
                  <span>Scheduled</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200"></div>
                  <span>Free Period</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
