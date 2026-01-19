// src/pages/Student/MyCourses.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Database, Globe, LucideCalendarDays, Play, Clock, Calendar, CheckCircle, PlayCircle } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";
import { useGetStudentCourses } from "../../hooks/mutations/useCourse";
import Button from "../../components/buttons/Button";
import { IMG_PREFIX } from "../../config";

const MyCourses = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isError } = useGetStudentCourses(user?.id);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 3000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const formatDate = (date) => {
    if (!date) return "Coming Soon";
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Check if current time is within course start date + enrolled time slot
  const isWithinCourseTimeSlot = (course) => {
    if (!course.startDate || !course.enrollment?.selectedTimeSlot) {
      return false;
    }

    const { startTime, endTime } = course.enrollment.selectedTimeSlot;
    const courseStartDate = new Date(course.startDate);
    const now = currentTime;

    // Get the course date string (YYYY-MM-DD)
    const courseDateStr = courseStartDate.toISOString().split('T')[0];

    // Create start and end datetime objects for the course
    const startDateTime = new Date(`${courseDateStr}T${startTime}:00`);
    const endDateTime = new Date(`${courseDateStr}T${endTime}:00`);

    // Check if current time is within the course time slot
    return now >= startDateTime && now <= endDateTime;
  };

  // Check if the course start date has passed
  const hasCoursePassed = (course) => {
    if (!course.startDate) return false;

    const courseStartDate = new Date(course.startDate);
    const { endTime } = course.enrollment?.selectedTimeSlot || { endTime: "23:59" };

    // Create end datetime for the course
    const courseDateStr = courseStartDate.toISOString().split('T')[0];
    const courseEndDateTime = new Date(`${courseDateStr}T${endTime}:00`);

    return currentTime > courseEndDateTime;
  };

  // Check if course is in the future
  const isCourseInFuture = (course) => {
    if (!course.startDate) return false;

    const courseStartDate = new Date(course.startDate);
    const { startTime } = course.enrollment?.selectedTimeSlot || { startTime: "00:00" };

    // Create start datetime for the course
    const courseDateStr = courseStartDate.toISOString().split('T')[0];
    const courseStartDateTime = new Date(`${courseDateStr}T${startTime}:00`);

    return currentTime < courseStartDateTime;
  };

  // Format time slot for display
  const formatTimeSlot = (course) => {
    if (!course.enrollment?.selectedTimeSlot) return "Not scheduled";
    const { startTime, endTime } = course.enrollment.selectedTimeSlot;
    return `${startTime} - ${endTime}`;
  };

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

  // Get button text based on course status
  const getButtonText = (course) => {
    if (isWithinCourseTimeSlot(course)) {
      return "Join Now";
    } else if (hasCoursePassed(course)) {
      return "Completed";
    } else if (isCourseInFuture(course)) {
      return "Upcoming";
    }
    return "View Course";
  };

  // Get button style based on status
  const getButtonStyle = (course) => {
    if (isWithinCourseTimeSlot(course)) {
      return "bg-gradient-to-r from-[#F6339A] to-[#9912F9] text-white";
    } else if (hasCoursePassed(course)) {
      return "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-600";
    } else if (isCourseInFuture(course)) {
      return "bg-gradient-to-r from-blue-500 to-purple-600 text-white";
    }
    return "bg-gradient-to-r from-gray-400 to-gray-500 text-white";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your courses...</p>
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
            Failed to load your courses
          </h3>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    );
  }

  const courses = data?.data || [];

  return (
    <div className="space-y-6 min-h-screen">
      {/* Header Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
        <p className="text-gray-600 mt-2">Your enrolled courses</p>
      </div>

      {/* Empty State */}
      {courses.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              You haven't enrolled in any courses yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start your learning journey by browsing our available courses
            </p>
            <button
              onClick={() => navigate("/student/browse-courses")}
              className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-medium"
            >
              Browse Courses
            </button>
          </div>
        </div>
      ) : (
        /* Courses Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {courses.map((course) => {
            const isFree = !course.isPaid || course.price === 0;
            const courseLevel = course?.level || "All Levels";
            const courseCategory = course?.category || "Uncategorized";
            const courseLanguage = course?.language || "English";

            // Get slots data
            const mainSlot = course?.slots?.[0];
            const optionalSlots = course?.optionalSlots || [];

            return (
              <div
                key={course._id}
                className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 relative h-full flex flex-col cursor-pointer"
                onClick={() => {
                  if (isWithinCourseTimeSlot(course)) {
                    navigate(`/join/${course?._id}`);
                  } else {
                    navigate(`/student/course/${course._id}`);
                  }
                }}
              >
                {/* Enrolled Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-2 py-1 bg-green-500 rounded-full text-xs font-medium text-white flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Enrolled
                  </span>
                </div>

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

<span className="absolute top-5 right-3 px-2 py-0.5 text-xs bg-red-600 text-white rounded-full">
                      Online Virtual Session
                    </span>
                  {/* Language Badge */}
                  {/* <div className="absolute top-5 right-3 z-10"> */}
                    {/* <span className="px-3 py-1 bg-green-600 rounded-full text-xs font-medium text-white">
                      {courseLanguage}
                    </span> */}
                    
                  {/* </div> */}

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
                  {course.enrollment?.selectedTimeSlot && (
                    <div className="flex items-start justify-evenly gap-1 mb-2">
                      <span className="text-xs font-semibold text-gray-500">
                        Your Slot
                      </span>
                      <span className="inline-flex items-center bg-green-600 text-white px-2 py-0.5 rounded text-[11px] gap-1 font-semibold">
                        <Clock className="w-3 h-3" />
                        {formatTime(course.enrollment.selectedTimeSlot.startTime)} – {formatTime(course.enrollment.selectedTimeSlot.endTime)}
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

                  {/* Status Badge */}
                  {/* <div className="mt-2 mb-2">
                    {isWithinCourseTimeSlot(course) ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 w-full justify-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                        Live Now • Join Session
                      </span>
                    ) : hasCoursePassed(course) ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 w-full justify-center">
                        Completed
                      </span>
                    ) : isCourseInFuture(course) ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 w-full justify-center">
                        Upcoming
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 w-full justify-center">
                        Session Ended
                      </span>
                    )}
                  </div> */}

                  {/* Price + Button */}
                  <div className="mt-auto pt-2 border-t border-gray-100 flex justify-between items-center">
                    <span className="font-bold text-gray-900 text-lg">
                      {isFree ? "Free" : `₹${course.price}`}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isWithinCourseTimeSlot(course)) {
                          navigate(`/join/${course?._id}`);
                        } else {
                          navigate(`/student/course/${course._id}`);
                        }
                      }}
                      className={`${getButtonStyle(course)} text-sm px-4 py-2 rounded-lg flex items-center gap-1.5`}
                    >
                      {isWithinCourseTimeSlot(course) && (
                        <PlayCircle className="w-5 h-5" />
                      )}
                      {getButtonText(course)}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyCourses;