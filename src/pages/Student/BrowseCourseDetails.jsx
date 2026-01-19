// src/pages/Student/BrowseCourseDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Globe,
  Layers,
  CalendarDays,
  Database,
  Clock,
  Calendar,
} from "lucide-react";

import Button from "../../components/buttons/Button";
import BatchSelector from "../../components/BatchSelector";
import {
  useGetAllCourses,
  useEnrollCourse,
  useVerifyPaymentAndEnroll,
} from "../../hooks/mutations/useCourse";
import { useAuthStore } from "../../stores/authStore";
import { IMG_PREFIX } from "../../config";
import { toast } from "react-hot-toast";

const BrowseCourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);

  const { user } = useAuthStore();

  const { data, isLoading, isError } = useGetAllCourses();
  const course = data?.data?.find((c) => c._id === id);

  useEffect(() => {
    const storedCourseId = sessionStorage.getItem('courseId');
    return storedCourseId ? sessionStorage.removeItem('courseId') : undefined;
  }, []);

  // Enrollment mutation
  const { mutate: enrollCourse } = useEnrollCourse(
    course?._id,
    handlePaymentRequired,
    handleEnrollmentSuccess
  );

  const { mutate: verifyPayment } = useVerifyPaymentAndEnroll(
    handlePaymentSuccess
  );

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  // Helper function to format time
  const formatTime = (time) => {
    if (!time) return "";
    const [h, m] = time.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Handle enrollment click
  const handleEnrollClick = () => {
    if (!user) {
      toast.error("Please login to enroll in courses");
      navigate("/login");
      return;
    }

    setSelectedCourse(course);
    setShowBatchModal(true);
  };

  // Handle batch selection
  const handleBatchSelect = (selectionData) => {
    if (!selectedCourse) return;

    setIsEnrolling(true);
    enrollCourse({
      selectedDate: selectionData.selectedDate,
      selectedTimeSlot: selectionData.selectedTimeSlot,
    });
  };

  // Payment handler
  function handlePaymentRequired(paymentData) {
    const { order, razorpayKey, course, enrollment } = paymentData;

    const options = {
      key: razorpayKey,
      amount: order.amount,
      currency: order.currency,
      name: "Course Enrollment",
      description: course.title,
      order_id: order.id,
      handler: function (response) {
        verifyPayment({
          courseId: course.id,
          selectedDate: enrollment.selectedDate,
          selectedTimeSlot: enrollment.selectedTimeSlot,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
      },
      prefill: {
        name: user?.name || "",
        email: user?.email || "",
      },
      theme: {
        color: "#3B82F6",
      },
      modal: {
        ondismiss: function () {
          setIsEnrolling(false);
          toast.error("Payment cancelled");
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  }

  // Success handlers
  function handleEnrollmentSuccess() {
    setIsEnrolling(false);
    setShowBatchModal(false);
    setSelectedCourse(null);
    toast.success("Successfully enrolled in the course!");
    navigate("/student/my-courses");
  }

  function handlePaymentSuccess() {
    setIsEnrolling(false);
    setShowBatchModal(false);
    setSelectedCourse(null);
    toast.success("Payment successful! You are now enrolled.");
    navigate("/student/my-courses");
  }

  // Check if user is already enrolled
  const isAlreadyEnrolled = course?.enrollments?.some(
    (enrollment) => enrollment.userId?._id === user?.id
  );

  // Get slots data
  const mainSlots = course?.slots || [];
  const optionalSlots = course?.optionalSlots || [];

  /* ================= LOADING ================= */
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading course details...</p>
        </div>
      </div>
    );
  }

  /* ================= ERROR ================= */
  if (isError || !course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Course not found
          </h2>
          <Button
            text="Back to Courses"
            onSubmit={() => navigate("/student/browse-courses")}
            style="bg-pink-600 text-white px-6 py-2 rounded"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* ================= BACK ================= */}
      <Button
        icon={ArrowLeft}
        text="Back to Courses"
        onSubmit={() => navigate("/student/browse-courses")}
        style="bg-gray-100 text-gray-700 px-4 py-2 rounded mb-2"
      />

      {/* ================= HEADER ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* IMAGE */}
        <div className="rounded-xl overflow-hidden shadow-md border">
          <img
            src={`${IMG_PREFIX}${course.thumbnail}`}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* INFO */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${course.isPaid ? "bg-green-600" : "bg-blue-600"
                }`}
            >
              {course.isPaid ? "Paid Course" : "Free Course"}
            </span>

            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
              {course.level}
            </span>

            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
              <Globe size={12} className="inline mr-1" />
              {course.language}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>

          <h1 className="text-sm bg-red-600 text-white font-semibold px-4 py-2 w-fit rounded-full">Online Virtual Session</h1>

          <p className="text-gray-600 leading-relaxed">{course.description}</p>

          {/* META */}
          <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <CalendarDays size={16} />
              Starts: {formatDate(course.startDate)}
            </div>

            <div className="flex items-center gap-2">
              <Layers size={16} />
              Level: {course.level}
            </div>

            <div className="flex items-center gap-2">
              <Database size={16} />
              Available Slots: {mainSlots.length}
            </div>

            <div className="flex items-center gap-2">
              <Globe size={16} />
              Language: {course.language}
            </div>
          </div>

          {/* ===== SLOTS SECTION ===== */}
          {(mainSlots.length > 0 || optionalSlots.length > 0) && (
            <div className="space-y-4">
              {/* Main Slots */}
              {mainSlots.length > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">
                    Available Slots
                  </h3>
                  <div className="space-y-2">
                    {mainSlots.map((slot, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">
                            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                          </span>
                        </div>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          Available
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Slots */}
              {optionalSlots.length > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">
                    Optional Slots
                  </h3>
                  <div className="space-y-2">
                    {optionalSlots.map((slot, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">
                            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                          </span>
                        </div>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                          Alternative
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PRICE */}
          <div className="text-2xl font-bold text-gray-900">
            {course.isPaid ? `₹${course.price}` : "Free"}
          </div>

          {/* ENROLLMENT STATUS */}
          {isAlreadyEnrolled && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-green-700 font-medium">
                ✓ You are already enrolled in this course
              </p>
              <Button
                text="Go to My Courses"
                onSubmit={() => navigate("/student/my-courses")}
                style="mt-2 bg-green-600 text-white px-4 py-2 text-sm"
              />
            </div>
          )}

          {/* ACTION */}
          <Button
            text={isAlreadyEnrolled ? "Already Enrolled" : "Enroll Now"}
            style={
              isAlreadyEnrolled
                ? "bg-gray-400 text-white px-6 py-3 cursor-not-allowed"
                : course.isPaid
                  ? "bg-gradient-to-r from-green-500 to-blue-600 text-white px-6 py-3"
                  : "bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3"
            }
            onSubmit={handleEnrollClick}
            disabled={isAlreadyEnrolled || isEnrolling}
            isLoading={isEnrolling}
          />

          {!user && !isAlreadyEnrolled && (
            <p className="text-sm text-gray-500">
              Please login to enroll in this course
            </p>
          )}
        </div>
      </div>

      {/* ================= BATCH SELECTOR MODAL ================= */}
      <BatchSelector
        courseId={selectedCourse?._id}
        courseName={selectedCourse?.title}
        isOpen={showBatchModal}
        onClose={() => {
          setShowBatchModal(false);
          setSelectedCourse(null);
        }}
        onBatchSelect={handleBatchSelect}
      />
    </div>
  );
};

export default BrowseCourseDetails;