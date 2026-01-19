import React, { useState, useEffect } from "react";
import { X, Calendar, Clock, Users, AlertCircle, Globe } from "lucide-react";
import { toast } from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import API_URLS from "../api/urls";
import { http } from "../api/httpClient";

const BatchSelector = ({
  courseId,
  courseName,
  isOpen,
  onClose,
  onBatchSelect,
  isEnrolling,
}) => {
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);

  const getToken = () => {
    const { getToken } = useAuthStore.getState();
    return getToken();
  };

  const {
    data: slotsData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["availableSlots", courseId],
    queryFn: async () => {
      const token = getToken();
      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : {};

      const response = await http.get(
        API_URLS.GET_AVAILABLE_SLOTS(courseId),
        config
      );
      return response.data;
    },
    enabled: isOpen && !!courseId,
  });

  /* ================= DEFAULT SLOT (ONLY ACTIVE SLOT) ================= */
  useEffect(() => {
    if (slotsData?.data?.slots?.length) {
      const firstAvailable = slotsData.data.slots.find(
        (slot) => slot.isAvailable
      );
      if (firstAvailable) {
        setSelectedTimeSlot(firstAvailable);
      }
    }
  }, [slotsData]);

  useEffect(() => {
    if (isError) {
      toast.error(error?.message || "Failed to load available slots");
    }
  }, [isError, error]);

  const handleTimeSlotSelect = (slot) => {
    if (!slot.isSelectable) return;
    if (slot.isAvailable) {
      setSelectedTimeSlot(slot);
    }
  };

  const handleConfirm = () => {
    if (!selectedTimeSlot) {
      toast.error("Please select a time slot");
      return;
    }

    onBatchSelect({
      selectedTimeSlot: {
        startTime: selectedTimeSlot.startTime,
        endTime: selectedTimeSlot.endTime,
      },
    });
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  if (!isOpen) return null;

  /* ================= SLOT MERGING LOGIC ================= */
  const activeSlots = slotsData?.data?.slots || [];
  const optionalSlots = slotsData?.data?.optionalSlots || [];

  const slots = [
    ...activeSlots.map((slot) => ({
      ...slot,
      slotType: "ACTIVE",
      isSelectable: true,
    })),
    ...optionalSlots.map((slot) => ({
      ...slot,
      slotType: "OPTIONAL",
      isSelectable: false,
    })),
  ];

  const startDate = slotsData?.data?.startDate;
  const language = slotsData?.data?.language || "";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-2xl w-[95vw] sm:w-full max-w-4xl max-h-[90vh] overflow-hidden">

        {/* ================= HEADER ================= */}
        <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white p-4 sm:p-6 flex justify-between">
          <div>
            <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
              Select Time Slot
              {language && (
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  <Globe className="w-4 h-4" /> {language}
                </span>
              )}
            </h2>
            <p className="text-pink-100 text-sm">{courseName}</p>
            {startDate && (
              <p className="text-pink-100 text-sm mt-1">
                <Calendar className="inline w-4 h-4 mr-1" />
                {formatDate(startDate)}
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            className=""
          >
            <X className="hover:bg-white hover:text-pink-600 rounded-full cursor-pointer" />
          </button>
        </div>

        {/* ================= BODY ================= */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {isLoading ? (
            <div className="text-center py-10">Loading slots...</div>
          ) : slots.length === 0 ? (
            <div className="text-center py-10 text-gray-600">
              No slots available
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {slots.map((slot, index) => {
                const isSelected =
                  selectedTimeSlot?.startTime === slot.startTime &&
                  selectedTimeSlot?.endTime === slot.endTime;

                return (
                  <button
                    key={index}
                    onClick={() => handleTimeSlotSelect(slot)}
                    disabled={!slot.isSelectable}
                    className={`border-2 rounded-lg p-4 text-left transition-all
                      ${isSelected
                        ? "border-pink-600 bg-pink-50"
                        : slot.isSelectable
                          ? "border-gray-300 hover:border-pink-400"
                          : "border-gray-200 bg-gray-100 cursor-not-allowed opacity-70"
                      }
                    `}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold">
                        {slot.startTime} - {slot.endTime}
                      </span>

                      {slot.slotType === "OPTIONAL" && (
                        <span className="text-xs bg-gray-300 px-2 py-1 rounded-full">
                          Upcoming
                        </span>
                      )}
                    </div>

                    <div className="text-sm text-gray-600 flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {slot.availableSeats} / {slot.maxCapacity} seats
                    </div>

                    {slot.slotType === "OPTIONAL" && (
                      <p className="text-xs text-gray-500 italic mt-2">
                        Please wait until the current slot is filled
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ================= FOOTER ================= */}
        <div className="border-t bg-gray-50 p-4 flex flex-col sm:flex-row justify-end gap-3">
          <button
            onClick={handleConfirm}
            disabled={!selectedTimeSlot || isEnrolling}
            className={`px-6 py-2 rounded-lg text-white
              ${selectedTimeSlot
                ? "bg-pink-600 hover:bg-pink-700"
                : "bg-gray-400 cursor-not-allowed"
              }
            `}
          >
            {isEnrolling ? "Enrolling..." : "Confirm Enrollment"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BatchSelector;
