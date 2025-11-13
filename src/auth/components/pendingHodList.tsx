import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api/client";
import { Loader2, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { api_base_url } from "@/lib/constants/constant";

interface HodWaitingItem {
  WaitID: string;
  LecturerID: string;
  PotentialDepartment: string;
  AdditionalMessage: { String: string; Valid: boolean };
  FacultyID: string;
  FacultyName: string;
  UniversityID: string;
  Approved: { Bool: boolean; Valid: boolean };
}

export function PendingHodsList() {
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const {
    data: hods = [],
    isLoading,
    error,
  } = useQuery<HodWaitingItem[]>({
    queryKey: ["pending-hods"],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{
          Message: string;
          Data: HodWaitingItem[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(`${api_base_url}/api/v1/registration/dean/pendinghods`);
        return response.Data || [];
      } catch (err) {
        toast.error("Failed to fetch pending HODs");
        throw err;
      }
    },
  });

  const handleHodClick = (waitID: string, lecturerID: string) => {
    navigate(`/dean/waitinglist/hod/${waitID}?lecturerId=${lecturerID}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-foreground text-lg">
            Loading pending HOD requests...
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
          <p className="text-foreground text-lg">Failed to load pending HODs</p>
        </div>
      </div>
    );
  }

  if (hods.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <p className="text-foreground text-lg">No pending HOD requests</p>
          <p className="text-muted-foreground mt-2">
            All HOD confirmations have been processed
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-emerald-50 to-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-8 h-8 text-emerald-600" />
            <h1 className="text-4xl font-bold text-foreground">
              Pending HOD Confirmations
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Review and approve department HOD requests. Click on any request to
            view details and take action.
          </p>
          <div className="mt-4 inline-block bg-emerald-100 px-4 py-2 rounded-full">
            <p className="text-emerald-700 font-semibold">
              {hods.length} pending request{hods.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hods.map((hod) => (
            <button
              key={hod.WaitID}
              onClick={() => handleHodClick(hod.WaitID, hod.LecturerID)}
              onMouseEnter={() => setHoveredId(hod.WaitID)}
              onMouseLeave={() => setHoveredId(null)}
              className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300"
            >
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Card base */}
              <div className="absolute inset-0 bg-white border border-slate-200 group-hover:border-emerald-300 transition-colors duration-300" />

              {/* Decorative accent */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-600/20 to-transparent rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Content */}
              <div className="relative h-full p-6 flex flex-col justify-between z-10">
                <div>
                  <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2 opacity-70 group-hover:opacity-100">
                    Department Request
                  </p>
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-emerald-600 transition-colors duration-300 text-left line-clamp-2">
                    {hod.PotentialDepartment}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Faculty
                    </p>
                    <p className="text-sm font-semibold text-emerald-700 line-clamp-1">
                      {hod.FacultyName}
                    </p>
                  </div>
                  {hod.AdditionalMessage.String && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {hod.AdditionalMessage.String}
                    </p>
                  )}

                  {/* Action indicator */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground bg-slate-100 group-hover:bg-emerald-100 px-3 py-1 rounded-full transition-colors duration-300">
                      {hod.FacultyID.slice(0, 8)}...
                    </span>
                    <div className="w-8 h-8 rounded-full bg-emerald-600/20 group-hover:bg-emerald-600/40 flex items-center justify-center transition-colors duration-300">
                      <svg
                        className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform duration-300"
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
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 to-teal-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
