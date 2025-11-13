import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api/client";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  GraduationCap,
} from "lucide-react";
import { toast } from "sonner";
import { api_base_url } from "@/lib/constants/constant";

interface LecturerWaitingItem {
  WaitID: string;
  LecturerID: string;
  AdditionalMessage: { String: string; Valid: boolean };
  FacultyID: string;
  FacultyName: string;
  UniversityID: string;
  DepartmentID: string;
  DepartmentName: string;
  Approved: { Bool: boolean; Valid: boolean };
}

export function PendingLecturersList() {
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const {
    data: lecturers = [],
    isLoading,
    error,
  } = useQuery<LecturerWaitingItem[]>({
    queryKey: ["pending-lecturers"],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{
          Message: string;
          Data: LecturerWaitingItem[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(`${api_base_url}/api/v1/registration/hod/pendinglecturers`);

        return response.Data || [];
      } catch (err) {
        toast.error("Failed to fetch pending lecturers");
        throw err;
      }
    },
  });

  const handleLecturerClick = (waitID: string, lecturerID: string) => {
    navigate(`/hod/waitinglist/lecturer/${waitID}?lecturerId=${lecturerID}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-amber-600 mx-auto mb-4" />
          <p className="text-foreground text-lg">
            Loading pending lecturer requests...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-foreground text-lg">
            Failed to load pending lecturers
          </p>
        </div>
      </div>
    );
  }

  if (lecturers.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <p className="text-foreground text-lg">
            No pending lecturer requests
          </p>
          <p className="text-muted-foreground mt-2">
            All lecturer confirmations have been processed
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-8 h-8 text-amber-600" />
            <h1 className="text-4xl font-bold text-foreground">
              Pending Lecturer Confirmations
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Review and approve lecturer requests for your department. Click on
            any request to view details and take action.
          </p>
          <div className="mt-4 inline-block bg-amber-100 px-4 py-2 rounded-full">
            <p className="text-amber-700 font-semibold">
              {lecturers.length} pending request
              {lecturers.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lecturers.map((lecturer) => (
            <button
              key={lecturer.WaitID}
              onClick={() =>
                handleLecturerClick(lecturer.WaitID, lecturer.LecturerID)
              }
              onMouseEnter={() => setHoveredId(lecturer.WaitID)}
              onMouseLeave={() => setHoveredId(null)}
              className="group relative h-72 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105"
            >
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-amber-600 via-orange-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Card base */}
              <div className="absolute inset-0 bg-white border border-slate-200 group-hover:border-amber-300 transition-colors duration-300" />

              {/* Decorative accent */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-600/20 to-transparent rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Content */}
              <div className="relative h-full p-6 flex flex-col justify-between z-10">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-amber-100 rounded-lg group-hover:bg-white/20 transition-colors duration-300">
                      <GraduationCap className="w-5 h-5 text-amber-600 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider group-hover:text-white transition-colors duration-300">
                      Lecturer Request
                    </p>
                  </div>
                  <h3 className="text-xl font-bold text-foreground group-hover:text-white transition-colors duration-300 text-left line-clamp-2 mb-3">
                    {lecturer.DepartmentName || lecturer.DepartmentID}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground group-hover:text-amber-100 mb-1 transition-colors duration-300">
                      Faculty
                    </p>
                    <p className="text-sm font-semibold text-amber-700 group-hover:text-white line-clamp-1 transition-colors duration-300">
                      {lecturer.FacultyName}
                    </p>
                  </div>
                  {lecturer.AdditionalMessage.Valid &&
                    lecturer.AdditionalMessage.String && (
                      <div className="bg-slate-50 group-hover:bg-white/20 p-3 rounded-lg transition-colors duration-300">
                        <p className="text-xs text-muted-foreground group-hover:text-white line-clamp-2 transition-colors duration-300">
                          {lecturer.AdditionalMessage.String}
                        </p>
                      </div>
                    )}

                  {/* Action indicator */}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-medium text-muted-foreground bg-slate-100 group-hover:bg-white/20 group-hover:text-white px-3 py-1 rounded-full transition-colors duration-300">
                      ID: {lecturer.LecturerID.slice(0, 8)}...
                    </span>
                    <div className="w-8 h-8 rounded-full bg-amber-600/20 group-hover:bg-white/30 flex items-center justify-center transition-colors duration-300">
                      <svg
                        className="w-4 h-4 text-amber-600 group-hover:text-white group-hover:translate-x-1 transition-all duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover indicator line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 to-orange-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
