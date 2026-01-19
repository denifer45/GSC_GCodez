// src/components/Courses/CourseCard.jsx
import React from "react";
import { Clock, CheckCircle, PlayCircle, Calendar } from "lucide-react";
import { IMG_PREFIX } from "../../../config";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../stores/authStore";

const CourseCard = ({ course, isStudent, isEnrolled, recentlyEnrolled }) => {
  const navigate = useNavigate();
  const { isAuthenticated, hasRole, user } = useAuthStore();

  const courseId = course._id || course.courseId;
  const isFree = !course.isPaid || course.price === 0;
  const courseCategory = course?.category || "Uncategorized";
  const courseLevel = course?.level || "All Levels";
  const courseLanguage = course?.language || "English";

  const mainSlot = course?.slots?.[0];
  const optionalSlots = course?.optionalSlots || [];

  /* ===== Helpers ===== */
  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "Coming Soon";

  const formatTime = (time) => {
    const [h, m] = time.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  /* ===== Actions ===== */
  const handleEnrollNow = (id) => {
    if (!isAuthenticated()) {
      sessionStorage.setItem("courseId", id);
      navigate("/login");
      return;
    }
    if (hasRole("Student")) navigate(`/student/browse-courses/${courseId}`);
    else if (hasRole("Trainer")) navigate("/trainer/courses");
    else if (hasRole("Admin")) navigate("/admin/courses");
    else navigate("/dashboard");
  };

  const handleGoToCourse = () => {
    navigate(`/student/course/${courseId}`);
  };

  const isAlreadyEnrolled = course?.enrollments?.some(
    (e) => e.userId?._id === user?.id
  );

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-xl transition-all h-full flex flex-col relative">
      {/* IMAGE */}
      <div className="h-44 relative">
        <img
          src={`${IMG_PREFIX}${course.thumbnail}`}
          alt={course.title}
          className="w-full h-full object-cover"
        />

        <span className="absolute top-5 right-3 bg-green-600 text-white text-xs px-3 py-1 rounded-full">
          {courseLanguage}
        </span>

        {/* {isFree && (
          <span className="absolute top-5 left-3 bg-green-600 text-white text-xs px-3 py-1 rounded-full">
            FREE
          </span>
        )} */}
{
  !isFree && (
    <span className="absolute top-5 left-3 bg-red-600 text-white text-xs px-3 py-1 rounded-full">
      Paid
    </span>
  )
}
<span className="absolute top-5 left-3 px-2 py-0.5 text-xs bg-red-600 text-white rounded-full">
           Online Virtual Session
          </span>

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

      {/* CONTENT */}
      <div className="px-4 py-2 flex flex-col flex-grow w-full">
        <p className="text-sm font-extrabold text-center text-gray-700 mb-1">
          {course.title}
        </p>

        <p className="text-xs text-gray-600 line-clamp-2 mb-2">
          {course.description}
        </p>

        {/* CATEGORY */}
        <div className="flex gap-2 mb-2">
           {/* <span className="px-2 py-0.5 text-[11px] bg-blue-100 text-blue-700 rounded-full">
            Online Virtual  Session
          </span> */}
          <span className="px-2 py-0.5 text-[11px] bg-blue-100 text-blue-700 rounded-full">
            {courseCategory}
          </span>
            <span className="px-2 py-0.5 text-[11px] bg-purple-100 text-purple-700 rounded-full">
              {courseLevel}
            </span>
        </div>

        {/* DATE */}
        <div className="flex items-center text-xs text-gray-600 mb-2">
          <Calendar className="w-3.5 h-3.5 mr-1" />
          {formatDate(course.startDate)}
        </div>

        {/* ===== AVAILABLE SLOT ===== */}
        {mainSlot && (
          <div className="flex items-start justify-evenly gap-1 mb-2">
            <span className="text-xs font-semibold text-gray-500">
              Available Slot
            </span>

            <span className="inline-flex items-center   bg-green-600 text-white px-2 py-0.5 rounded text-[11px] gap-1 font-semibold ">
              <Clock className="w-3 h-3" />
              {formatTime(mainSlot.startTime)} – {formatTime(mainSlot.endTime)}
            </span>
          </div>
        )}

        {/* ===== OPTIONAL SLOTS (CUSTOM 3-POSITION LAYOUT) ===== */}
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

                {/* Third optional slot - right side (under first) */}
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
        {/* FOOTER */}
        <div className="mt-auto pt-2 border-t border-gray-100 flex justify-between items-center">
          <span className="font-bold text-gray-900 text-lg">
            {isFree ? "Free" : `₹${course.price}`}
          </span>

          {isStudent && isEnrolled ? (
            <button
              onClick={handleGoToCourse}
              className="bg-gradient-to-r from-[#E50077] to-[#9912F9] text-white text-sm px-4 py-2 rounded-lg flex items-center gap-1.5"
            >
              <PlayCircle className="w-5 h-5" />
              Go to Course
            </button>
          ) : (
            <button
              onClick={() => handleEnrollNow(course._id)}
              className="bg-gradient-to-r from-[#E50077] to-[#9912F9] text-white text-sm px-4 py-2 rounded-lg"
            >
              {isAlreadyEnrolled ? "Enrolled" : "Enroll Now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
