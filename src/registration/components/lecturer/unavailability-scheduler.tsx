import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Clock, Calendar, AlertCircle, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface LecturerUnavailability {
  id: string;
  unavailabilityReason: string;
  unavailabilityDay: string;
  unavailabilityStartTime: string;
  unavailabilityEndTime: string;
}

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function UnavailabilityScheduler() {
  const [unavailabilities, setUnavailabilities] = useState<
    LecturerUnavailability[]
  >([]);
  const [currentSlot, setCurrentSlot] = useState<
    Partial<LecturerUnavailability>
  >({
    unavailabilityDay: "",
    unavailabilityStartTime: "08:00",
    unavailabilityEndTime: "17:00",
    unavailabilityReason: "",
  });

  const addSlot = () => {
    if (
      !currentSlot.unavailabilityDay ||
      !currentSlot.unavailabilityStartTime ||
      !currentSlot.unavailabilityEndTime
    ) {
      toast.error("Please select a day and time range");
      return;
    }

    const newSlot: LecturerUnavailability = {
      id: Date.now().toString(),
      unavailabilityDay: currentSlot.unavailabilityDay,
      unavailabilityStartTime: currentSlot.unavailabilityStartTime || "08:00",
      unavailabilityEndTime: currentSlot.unavailabilityEndTime || "17:00",
      unavailabilityReason: currentSlot.unavailabilityReason || "",
    };

    setUnavailabilities([...unavailabilities, newSlot]);
    setCurrentSlot({
      unavailabilityDay: "",
      unavailabilityStartTime: "08:00",
      unavailabilityEndTime: "17:00",
      unavailabilityReason: "",
    });
    toast.success("Unavailability slot added");
  };

  const removeSlot = (id: string) => {
    setUnavailabilities(unavailabilities.filter((slot) => slot.id !== id));
    toast.success("Slot removed");
  };

  const createUnavailabilityMutation = useMutation({
    mutationFn: async (data: LecturerUnavailability[]) => {
      const payload = {
        unavailability: data.map((slot) => {
          const startDate = new Date(
            `1970-01-01T${slot.unavailabilityStartTime}:00`
          );
          const endDate = new Date(
            `1970-01-01T${slot.unavailabilityEndTime}:00`
          );

          return {
            unavailabilityReason: slot.unavailabilityReason,
            unavailabilityDay: slot.unavailabilityDay,
            unavailabilityStartTime: startDate.toISOString(),
            unavailabilityEndtime: endDate.toISOString(),
          };
        }),
      };

      return apiClient.post(
        `${api_base_url}/api/v1/registration/lecturer/unavailability`,
        payload
      );
    },
    onSuccess: () => {
      toast.success("Unavailability schedule saved successfully!");
      setUnavailabilities([]);
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleSubmit = () => {
    if (unavailabilities.length === 0) {
      toast.error("Please add at least one unavailability slot");
      return;
    }
    createUnavailabilityMutation.mutate(unavailabilities);
  };

  const groupedSlots = WEEKDAYS.map((day) => ({
    day,
    slots: unavailabilities.filter((slot) => slot.unavailabilityDay === day),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 flex items-center justify-center shadow-2xl">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-900 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                Set Your Unavailability
              </h1>
              <p className="text-slate-600 text-lg mt-1">
                Let the system know when you're not available for scheduling
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Add New Slot Panel */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-2xl overflow-hidden bg-white">
              <div className="p-6 bg-gradient-to-br from-indigo-600 to-sky-500">
                <div className="flex items-center gap-3 text-white">
                  <Plus className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">Add Time Slot</h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Day Selection */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Select Day
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {WEEKDAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setCurrentSlot({
                            ...currentSlot,
                            unavailabilityDay: day,
                          })
                        }
                        className={`h-12 rounded-lg font-semibold transition-all text-sm ${
                          currentSlot.unavailabilityDay === day
                            ? "bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-lg scale-105"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:scale-102"
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Range */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Start Time
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 w-5 h-5 text-indigo-500 pointer-events-none" />
                      <input
                        type="time"
                        value={currentSlot.unavailabilityStartTime}
                        onChange={(e) =>
                          setCurrentSlot({
                            ...currentSlot,
                            unavailabilityStartTime: e.target.value,
                          })
                        }
                        className="w-full h-11 text-base pl-11 pr-4 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-indigo-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      End Time
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 w-5 h-5 text-indigo-500 pointer-events-none" />
                      <input
                        type="time"
                        value={currentSlot.unavailabilityEndTime}
                        onChange={(e) =>
                          setCurrentSlot({
                            ...currentSlot,
                            unavailabilityEndTime: e.target.value,
                          })
                        }
                        className="w-full h-11 text-base pl-11 pr-4 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-indigo-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Reason{" "}
                    <span className="text-slate-400 font-normal">
                      (Optional)
                    </span>
                  </label>
                  <div className="relative">
                    <AlertCircle className="absolute left-3 top-3 w-5 h-5 text-indigo-500 pointer-events-none" />
                    <textarea
                      value={currentSlot.unavailabilityReason}
                      onChange={(e) =>
                        setCurrentSlot({
                          ...currentSlot,
                          unavailabilityReason: e.target.value,
                        })
                      }
                      placeholder="e.g., Meeting, Personal appointment"
                      rows={3}
                      className="w-full text-base pl-11 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-indigo-500/10 transition-all focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <Button
                  onClick={addSlot}
                  className="w-full h-12 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-700 hover:to-sky-600 text-white font-semibold shadow-lg"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Time Slot
                </Button>
              </div>
            </Card>
          </div>

          {/* Weekly Schedule View */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-2xl overflow-hidden">
              <div className="p-6 bg-gradient-to-r from-indigo-600 to-sky-500">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-6 h-6" />
                    <h2 className="text-2xl font-bold">Your Weekly Schedule</h2>
                  </div>
                  <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur">
                    <Sparkles className="w-5 h-5" />
                    <span className="font-semibold">
                      {unavailabilities.length} Slots
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {unavailabilities.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-10 h-10 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                      No unavailability slots yet
                    </h3>
                    <p className="text-slate-600">
                      Add your first time slot to get started
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {groupedSlots
                      .filter((group) => group.slots.length > 0)
                      .map((group) => (
                        <div key={group.day}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-2 h-2 rounded-full bg-indigo-500" />
                            <h3 className="font-bold text-lg text-slate-900">
                              {group.day}
                            </h3>
                            <div className="flex-1 h-px bg-gradient-to-r from-indigo-200 to-transparent" />
                          </div>

                          <div className="grid gap-3">
                            {group.slots.map((slot) => (
                              <div
                                key={slot.id}
                                className="group p-4 bg-gradient-to-br from-indigo-50 to-sky-50 border-2 border-indigo-200 rounded-xl hover:shadow-lg transition-all"
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Clock className="w-5 h-5 text-indigo-600" />
                                      <span className="font-bold text-slate-900">
                                        {slot.unavailabilityStartTime} -{" "}
                                        {slot.unavailabilityEndTime}
                                      </span>
                                    </div>
                                    {slot.unavailabilityReason && (
                                      <p className="text-sm text-slate-600 ml-7">
                                        {slot.unavailabilityReason}
                                      </p>
                                    )}
                                  </div>
                                  <Button
                                    onClick={() => removeSlot(slot.id)}
                                    variant="ghost"
                                    size="icon"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 hover:text-red-600"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {unavailabilities.length > 0 && (
                <div className="p-6 border-t border-slate-200 bg-slate-50">
                  <Button
                    onClick={handleSubmit}
                    disabled={createUnavailabilityMutation.isPending}
                    className="w-full h-14 bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-700 hover:to-sky-600 text-white font-bold text-lg shadow-xl"
                  >
                    {createUnavailabilityMutation.isPending ? (
                      <span className="flex items-center gap-3">
                        <span className="animate-spin">⏳</span> Saving
                        Schedule...
                      </span>
                    ) : (
                      <span className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6" />
                        Save Unavailability Schedule
                      </span>
                    )}
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
