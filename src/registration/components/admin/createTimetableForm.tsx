import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Calendar, Clock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface TimetableConfig {
  universityId: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
}

export function CreateTimetableForm() {
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("17:00");

  const createTimetableMutation = useMutation({
    mutationFn: async (data: TimetableConfig) => {
      return apiClient.post(`${api_base_url}/api/v1/timetable/`, data);
    },
    onSuccess: () => {
      toast.success("Timetable created successfully!");
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const timeToISOString = (timeStr: string): string => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const universityId = "59a62832-e37f-4d13-82f4-b501a52d3433";
    if (!universityId) {
      toast.error("University ID not found. Please log in again.");
      return;
    }

    if (!startTime || !endTime) {
      toast.error("Please set both start and end times");
      return;
    }

    if (startTime >= endTime) {
      toast.error("End time must be after start time");
      return;
    }

    createTimetableMutation.mutate({
      universityId,
      startTime: timeToISOString(startTime), // Convert to ISO string
      endTime: timeToISOString(endTime), // Convert to ISO string
    });
  };

  const calculateDuration = (): string => {
    if (!startTime || !endTime) return "0";

    const [startHour, startMin] = startTime.split(":").map(Number);
    const [endHour, endMin] = endTime.split(":").map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    const durationMinutes = endMinutes - startMinutes;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/30">
              <Calendar className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-900">
                Configure Timetable Hours
              </h1>
              <p className="text-slate-600 mt-1">
                Set operational hours for all weekdays
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Main Configuration Card */}
          <Card className="mb-6 border-0 shadow-xl bg-white overflow-hidden">
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Daily Operating Hours
                  </h3>
                  <p className="text-sm text-slate-600">
                    These times will apply to all weekdays (Monday - Friday)
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-8 py-8">
                {/* Start Time */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide block text-center">
                    Start Time
                  </label>
                  <div className="relative">
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="h-20 w-48 text-3xl font-mono bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 text-center rounded-2xl shadow-lg focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Arrow */}
                <div className="text-5xl font-bold text-slate-300 mt-8">→</div>

                {/* End Time */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide block text-center">
                    End Time
                  </label>
                  <div className="relative">
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="h-20 w-48 text-3xl font-mono bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 text-center rounded-2xl shadow-lg focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>

              {/* Duration Display */}
              <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    Total Duration
                  </span>
                  <span className="text-2xl font-bold text-green-700">
                    {calculateDuration()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Info Card */}
          <Card className="mb-6 border-0 shadow-lg bg-gradient-to-br from-amber-50 to-orange-50">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">
                    Applied to All Weekdays
                  </h4>
                  <p className="text-sm text-slate-600">
                    This schedule will be applied to Monday through Friday. No
                    classes will be scheduled outside these hours.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={createTimetableMutation.isPending}
            className="w-full h-14 text-lg bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-700 hover:via-blue-600 hover:to-indigo-700 text-white shadow-xl shadow-blue-500/30"
          >
            <Save className="w-5 h-5 mr-2" />
            {createTimetableMutation.isPending
              ? "Creating timetable..."
              : "Create Timetable"}
          </Button>
        </form>
      </div>
    </div>
  );
}
