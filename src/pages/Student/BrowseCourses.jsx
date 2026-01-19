// src/pages/Student/BrowseCourses.jsx
import React, { useState } from "react";
import {
  Search,
  Filter,
  BookOpen,
  Star,
  Users,
  Clock,
  Calendar,
  Globe,
  Layers,
  Calendar1,
  Database,
  TimerIcon,
  LucideCalendarDays,
  Earth,
  EarthIcon,
  Globe2,
  GlobeLock,
  CheckCircle,
  PlayCircle,
} from "lucide-react";
import {
  useGetAllCourses,
  useEnrollCourse,
  useVerifyPaymentAndEnroll,
} from "../../hooks/mutations/useCourse";
import Button from "../../components/buttons/Button";
import BatchSelector from "../../components/BatchSelector";
import { toast } from "react-hot-toast";
import { useAuthStore } from "../../stores/authStore";
import { IMG_PREFIX } from "../../config";

import { useNavigate } from "react-router-dom";

const BrowseCourses = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const { user } = useAuthStore();

  const { data = [], isLoading, isError } = useGetAllCourses();
  const navigate = useNavigate();


  const { mutate: enrollCourse, isPending: isEnrolling } = useEnrollCourse(
    selectedCourse?._id,
    handlePaymentRequired,
    () => {
      setShowBatchModal(false);
      setSelectedCourse(null);
    }
  );

  const { mutate: verifyPayment } = useVerifyPaymentAndEnroll(() =>
    setShowBatchModal(false)
  );

  const coursesData = data?.data || [];

  const handleEnrollClick = (e, course) => {
    e.stopPropagation();
    setSelectedCourse(course);
    setShowBatchModal(true);
  };

  const handleBatchSelect = (selectionData) => {
    if (!selectedCourse) return;

    enrollCourse({
      selectedDate: selectionData.selectedDate,
      selectedTimeSlot: selectionData.selectedTimeSlot,
    });
  };

  const formatDate = (date) => {
    if (!date) return "Coming Soon";
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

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
        name: user.name,
        email: user.email,
        contact: user.phoneNumber,
      },
      theme: {
        color: "#3B82F6",
      },
      modal: {
        ondismiss: function () {
          toast.error("Payment cancelled");
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  }

  // First filter the courses
  const filteredCourses = coursesData.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLanguage =
      languageFilter === "all" ||
      course.language.toLowerCase() === languageFilter.toLowerCase();

    const matchesLevel =
      levelFilter === "all" ||
      course.level.toLowerCase() === levelFilter.toLowerCase();

    const matchesCategory =
      categoryFilter === "all" ||
      (categoryFilter === "free" && !course.isPaid) ||
      (categoryFilter === "paid" && course.isPaid);

    return matchesSearch && matchesLanguage && matchesLevel && matchesCategory;
  });

  // Then sort the filtered courses by start date in ascending order (earliest first)
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    const dateA = new Date(a.startDate);
    const dateB = new Date(b.startDate);

    if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0;
    if (isNaN(dateA.getTime())) return 1;
    if (isNaN(dateB.getTime())) return -1;

    return dateA - dateB;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading courses...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load courses
          </h3>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    );
  }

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

  return (
    <div className="space-y-6 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Browse Courses</h1>
        <p className="text-gray-600 mt-2">
          Explore a wide range of courses to learn and grow.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-pink-500 rounded-lg focus:ring-2 focus:outline-none focus:ring-pink-500"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-4 flex-wrap">
          {/* Language Filter */}
          <div className="relative flex-1 min-w-[150px]">
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="select select-secondary"
            >
              <option value="all">All Languages</option>
              <option value="tamil">Tamil</option>
              <option value="english">English</option>
            </select>
          </div>

          {/* Level Filter */}
          <div className="relative flex-1 min-w-[150px]">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="select select-secondary"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Category Filter for Free/Paid */}
          <div className="relative flex-1 min-w-[150px]">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="select select-secondary"
            >
              <option value="all">All Courses</option>
              <option value="free">Free Courses</option>
              <option value="paid">Paid Courses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Courses Grid - Use sortedCourses instead of filteredCourses */}
      {sortedCourses.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No courses found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search or filter terms
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setLanguageFilter("all");
                setLevelFilter("all");
                setCategoryFilter("all");
                setSortBy("newest");
              }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {sortedCourses.map((course) => {
            const isEnrolled = course?.enrollments?.some(
              (enrollment) => enrollment.userId?._id === user?.id
            );
            const isFree = !course.isPaid || course.price === 0;
            const courseLevel = course?.level || "All Levels";
            const courseCategory = course?.category || "Uncategorized";
            const courseLanguage = course?.language || "English";

            // Get slots data
            const mainSlot = course?.slots?.[0];
            const optionalSlots = course?.optionalSlots || [];

            return (
              <div
                onClick={() => {
                  navigate(`/student/browse-courses/${course._id}`);
                }}
                key={course._id}
                className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 relative h-full flex flex-col cursor-pointer"
              >
                {/* Enrolled Badge */}
                {isEnrolled && (
                  <div className="absolute top-3 left-3 z-10">
                    <span className="px-2 py-1 bg-green-500 rounded-full text-xs font-medium text-white flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Enrolled
                    </span>
                  </div>
                )}

                {/* Course Thumbnail */}
                <div className="h-44 w-full relative shrink-0">
                  <img
                    src={`${IMG_PREFIX}${course.thumbnail}`}
                    alt={course.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/400x200?text=Course+Image";
                    }}
                  />

                  {/* Language Badge */}
                  <div className="absolute top-5 right-3 z-10">
                    <span className="px-3 py-1 bg-green-600 rounded-full text-xs font-medium text-white">
                      {courseLanguage}
                    </span>
                  </div>
                  <span className="absolute top-5 left-3 px-2 py-0.5 text-xs bg-red-600 text-white rounded-full">
           Online Virtual Session
          </span>

                  {/* Free/Paid Badge */}
                  {/* {isFree ? (
                    <div className="absolute top-5 left-3 z-10">
                      <span className="px-3 py-1 bg-green-600 rounded-full text-xs font-medium text-white">
                        FREE
                      </span>
                    </div>
                  ) : (
                    <div className="absolute top-5 left-3 z-10">
                      <span className="px-3 py-1 bg-red-600 rounded-full text-xs font-medium text-white">
                        Paid
                      </span>
                    </div>
                  )} */}

                  {/* Online Session Badge */}
                  {/* <div className="absolute top-5 left-3 z-10">
                    {isFree ? (
                      <div className="absolute top-12 left-3 z-10">
                        <span className="px-2 py-0.5 text-xs bg-red-600 text-white rounded-full">
                          Online Virtual Session
                        </span>
                      </div>
                    ) : (
                      <div className="absolute top-12 left-3 z-10">
                        <span className="px-2 py-0.5 text-xs bg-red-600 text-white rounded-full">
                          Online Virtual Session
                        </span>
                      </div>
                    )}
                  </div> */}
                </div>

                {/* FULL-WIDTH BANNERS - BELOW IMAGE, ABOVE TITLE */}
                <div className="w-full">
                  {/* Information Technology Banner */}
                  <div className="bg-pink-500 text-white text-bold px-3 py-1 font-semibold text-center w-full">
                    Information Technology
                  </div>

                  {/* Work-Integrated Learning Program Banner */}
                  <div className="bg-gray-600 text-white text-sm px-3 py-1.5 font-semibold text-center w-full">
                    Work-Integrated Learning Program
                  </div>
                </div>

                {/* Course Details */}
                <div className="px-4 py-2 flex flex-col flex-grow w-full">
                  <p className="text-sm font-extrabold text-center text-gray-700 mb-1">
                    {course.title}
                  </p>

                  {/* Course Description */}
                  <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                    {course.description}
                  </p>

                  {/* Course Badges */}
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="px-2 py-0.5 text-[11px] bg-blue-100 text-blue-700 rounded-full">
                      {courseCategory}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] bg-purple-100 text-purple-700 rounded-full">
                      {courseLevel}
                    </span>
                  </div>

                  {/* Course Date */}
                  <div className="flex items-center text-xs text-gray-600 mb-2">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    <span className="truncate">
                      {formatDate(course.startDate)}
                    </span>
                  </div>

                  {/* ===== AVAILABLE SLOT ===== */}
                  {mainSlot && (
                    <div className="flex items-start justify-evenly gap-1 mb-2">
                      <span className="text-xs font-semibold text-gray-500">
                        Available Slot
                      </span>
                      <span className="inline-flex items-center bg-green-600 text-white px-2 py-0.5 rounded text-[11px] gap-1 font-semibold">
                        <Clock className="w-3 h-3" />
                        {formatTime(mainSlot.startTime)} – {formatTime(mainSlot.endTime)}
                      </span>
                    </div>
                  )}

                  {/* ===== OPTIONAL SLOTS ===== */}
                  {optionalSlots.length > 0 && (
                    <div className="gap-1 mb-2">
                      {/* Row 1: label (left) + first optional slot (right) */}
                      <div className="flex items-center justify-evenly mb-1">
                        <span className="text-xs font-semibold text-gray-500">
                          Optional Slot
                        </span>
                        {optionalSlots[0] && (
                          <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-gray-200 w-[130px] justify-center">
                            <Clock className="w-3 h-3" />
                            {formatTime(optionalSlots[0].startTime)} –{" "}
                            {formatTime(optionalSlots[0].endTime)}
                          </span>
                        )}
                      </div>

                      {/* Row 2: second optional (left) + third optional (right) */}
                      {(optionalSlots[1] || optionalSlots[2]) && (
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          {/* Second optional slot - left side */}
                          {optionalSlots[1] && (
                            <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-gray-200 w-[130px] justify-center">
                              <Clock className="w-3 h-3" />
                              {formatTime(optionalSlots[1].startTime)} –{" "}
                              {formatTime(optionalSlots[1].endTime)}
                            </span>
                          )}

                          {/* Third optional slot - right side */}
                          {optionalSlots[2] && (
                            <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-gray-200 w-[130px] justify-center">
                              <Clock className="w-3 h-3" />
                              {formatTime(optionalSlots[2].startTime)} –{" "}
                              {formatTime(optionalSlots[2].endTime)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Price + Button */}
                  <div className="mt-auto pt-2 border-t border-gray-100 flex justify-between items-center">
                    <span className="font-bold text-gray-900 text-lg">
                      {isFree ? "Free" : `₹${course.price}`}
                    </span>

                    {isEnrolled ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/student/course/${course._id}`);
                        }}
                        className="bg-gradient-to-r from-[#E50077] to-[#9912F9] text-white text-sm px-4 py-2 rounded-lg flex items-center gap-1.5"
                      >
                        <PlayCircle className="w-5 h-5" />
                        Go to Course
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleEnrollClick(e, course)}
                        className="bg-gradient-to-r from-[#E50077] to-[#9912F9] text-white text-sm px-4 py-2 rounded-lg"
                        disabled={isEnrolling && selectedCourse?._id === course._id}
                      >
                        {isEnrolling && selectedCourse?._id === course._id
                          ? "Enrolling..."
                          : "Enroll Now"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Batch Selection Modal */}
      <BatchSelector
        courseId={selectedCourse?._id}
        courseName={selectedCourse?.title}
        isEnrolling={isEnrolling}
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

export default BrowseCourses;