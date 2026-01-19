// src/components/cards/CourseCard.jsx
import React from "react";
import {
  Edit,
  Trash2,
  Eye,
  Clock,
  DollarSign,
  Users,
  FileText,
  Play,
  CheckCircle,
  Calendar,
  Globe,
  Layers,
  PlayCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../buttons/Button";
import { IMG_PREFIX } from "../../config";

const CourseCard = ({
  course, // Single course object
  mode = "student", // "student", "trainer", or "admin"
  isEnrolled = false,
  recentlyEnrolled = false,
  onEdit,
  onDelete,
  onView,
  onEnroll,
  onGoToCourse,
  badges = [],
}) => {
  const navigate = useNavigate();

  // Handle case where no course is provided
  if (!course) {
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden animate-pulse">
        <div className="h-40 w-full bg-gray-200"></div>
        <div className="p-4">
          <div className="h-5 bg-gray-200 rounded mb-3"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-3"></div>
          <div className="flex justify-between">
            <div className="h-8 w-20 bg-gray-200 rounded"></div>
            <div className="h-8 w-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  // Safe course access with defaults
  const courseId = course?._id || course?.courseId || "unknown";
  const isFree =
    !course?.isPaid || course?.price === 0 || course?.price === "0";
  const courseTitle = course?.title || "Untitled Course";
  const courseDescription = course?.description || "No description available";
  const courseLevel = course?.level || "All Levels";
  const coursePrice = course?.price || 0;
  const courseCategory = course?.category || "Uncategorized";
  const courseLanguage = course?.language || "English";
  const courseSlots = course?.timeSlots?.length || 0;
  const createdAt = course?.createdAt
    ? new Date(course.createdAt).toLocaleDateString()
    : "Unknown date";

  const handleStartLive = (id) => {
    if (id && id !== "unknown") {
      navigate(`/room/${id}`);
    }
  };

  // Get color classes for badges
  const getBadgeColorClass = (color) => {
    const colorMap = {
      blue: "bg-blue-100 text-blue-700 border-blue-200",
      purple: "bg-purple-100 text-purple-700 border-purple-200",
      indigo: "bg-indigo-100 text-indigo-700 border-indigo-200",
      green: "bg-green-100 text-green-700 border-green-200",
      orange: "bg-orange-100 text-orange-700 border-orange-200",
      red: "bg-red-100 text-red-700 border-red-200",
      yellow: "bg-yellow-100 text-yellow-700 border-yellow-200",
      gray: "bg-gray-100 text-gray-700 border-gray-200",
    };
    return colorMap[color] || colorMap.gray;
  };

  // Get icon component for badges
  const getBadgeIcon = (icon) => {
    const iconMap = {
      Calendar: <Calendar className="w-3 h-3 mr-1" />,
      Globe: <Globe className="w-3 h-3 mr-1" />,
      Layers: <Layers className="w-3 h-3 mr-1" />,
      Users: <Users className="w-3 h-3 mr-1" />,
      Clock: <Clock className="w-3 h-3 mr-1" />,
      FileText: <FileText className="w-3 h-3 mr-1" />,
      DollarSign: <DollarSign className="w-3 h-3 mr-1" />,
    };
    return iconMap[icon] || null;
  };

  // Trainer View - Simplified, smaller card without View/Edit/Delete
  if (mode === "trainer") {
    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300">
        {/* Course Header with Thumbnail */}
        <div className="h-40 w-full relative">
          <img
            src={`${IMG_PREFIX}${course.thumbnail}`}
            alt={courseTitle}
            className="w-full h-full object-cover"
          />

          {/* Paid/Free Badge */}
          <div className="absolute top-2 right-2">
            <span
              className={`inline-flex px-2 py-1 text-xs font-medium rounded-md ${
                course?.isPaid
                  ? "bg-orange-100 text-orange-800 border border-orange-200"
                  : "bg-green-100 text-green-800 border border-green-200"
              }`}
            >
              {course?.isPaid ? "Paid" : "Free"}
            </span>
          </div>

          {/* Level Badge */}
          <div className="absolute top-2 left-2">
            <span className="px-2 py-1 bg-black bg-opacity-70 rounded-md text-xs font-medium text-white">
              {courseLevel}
            </span>
          </div>
        </div>

        {/* Course Details */}
        <div className="p-4">
          <div className="mb-3">
            <h3 className="text-base font-bold text-gray-900 line-clamp-1 mb-1">
              {courseTitle}
            </h3>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {courseDescription}
          </p>

          {/* Course Badges */}
          <div className="flex flex-wrap gap-1 mb-3">
            <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-blue-100 text-blue-700 border-blue-200">
              <Layers className="w-3 h-3 mr-1" />
              {courseCategory}
            </span>
            <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-purple-100 text-purple-700 border-purple-200">
              <Globe className="w-3 h-3 mr-1" />
              {courseLanguage}
            </span>
          </div>

          {/* Course Stats */}
          <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
            <div className="flex items-center text-gray-600">
              <Users className="w-3.5 h-3.5 mr-2 text-green-500" />
              <span>{course?.enrollments?.length || 0} Enrolled</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Clock className="w-3.5 h-3.5 mr-2 text-purple-500" />
              <span>{courseSlots} Slots</span>
            </div>
          </div>

          {/* Trainer Actions - Only Start Live button */}
          <div className="flex justify-center">
            <button
              onClick={() => handleStartLive(courseId)}
              className="flex items-center justify-center w-full py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200"
              title="Start Live Class"
            >
              <Play className="w-4 h-4 mr-2" />
              Start Live Class
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin View - Same as before but smaller card
  if (mode === "admin") {
    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300">
        {/* Course Header with Thumbnail */}
        <div className="h-40 w-full relative">
          <img
            src={`${IMG_PREFIX}${course.thumbnail}`}
            alt={courseTitle}
            className="w-full h-full object-cover"
          />

          {/* Paid/Free Badge */}
          <div className="absolute top-2 right-2">
            <span
              className={`inline-flex px-2 py-1 text-xs font-medium rounded-md ${
                course?.isPaid
                  ? "bg-orange-100 text-orange-800 border border-orange-200"
                  : "bg-green-100 text-green-800 border border-green-200"
              }`}
            >
              {course?.isPaid ? "Paid" : "Free"}
            </span>
          </div>

          {/* Level Badge */}
          <div className="absolute top-2 left-2">
            <span className="px-2 py-1 bg-black bg-opacity-70 rounded-md text-xs font-medium text-white">
              {courseLevel}
            </span>
          </div>
        </div>

        {/* Course Details */}
        <div className="p-4">
          <div className="mb-3">
            <h3 className="text-base font-bold text-gray-900 line-clamp-1 mb-1">
              {courseTitle}
            </h3>
            <p className="text-xs text-gray-500">
              ID: {course?.courseId || "N/A"}
            </p>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {courseDescription}
          </p>

          {/* Course Badges */}
          <div className="flex flex-wrap gap-1 mb-3">
            <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-blue-100 text-blue-700 border-blue-200">
              <Layers className="w-3 h-3 mr-1" />
              {courseCategory}
            </span>
            <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-purple-100 text-purple-700 border-purple-200">
              <Globe className="w-3 h-3 mr-1" />
              {courseLanguage}
            </span>
            <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-orange-100 text-orange-700 border-orange-200">
              <Clock className="w-3 h-3 mr-1" />
              {courseSlots} slots
            </span>
          </div>

          {/* Course Stats */}
          <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
            <div className="flex items-center text-gray-600">
              <FileText className="w-3 h-3 mr-1 text-blue-500" />
              <span>{course?.resources?.length || 0} Resources</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Users className="w-3 h-3 mr-1 text-green-500" />
              <span>{course?.enrollments?.length || 0} Enrolled</span>
            </div>
          </div>

          {/* Admin Actions - All buttons included */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <button
                onClick={() => onView?.(course)}
                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors border border-blue-200"
                title="View Course"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onEdit?.(course)}
                className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors border border-green-200"
                title="Edit Course"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDelete?.(courseId)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors border border-red-200"
                title="Delete Course"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => handleStartLive(courseId)}
              className="flex items-center px-2 py-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded-md transition-colors border border-blue-200"
              title="Start Live Class"
            >
              <Play className="w-3 h-3 mr-1" />
              Live
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Student View - Smaller card
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 relative">
      {/* Enrolled Badge */}
      {isEnrolled && (
        <div className="absolute top-2 left-2 z-10">
          <span className="px-2 py-1 bg-green-500 rounded-md text-xs font-medium text-white flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Enrolled
          </span>
        </div>
      )}

      {/* Recently Enrolled */}
      {recentlyEnrolled && (
        <div className="absolute top-9 left-2 z-10 animate-pulse">
          <span className="px-2 py-1 bg-green-600 rounded-md text-xs font-medium text-white">
            ✓ Successfully Enrolled!
          </span>
        </div>
      )}

      {/* Course Thumbnail */}
      <div className="h-40 w-full relative">
        <img
          src={`${IMG_PREFIX}${course.thumbnail}`}
          alt={courseTitle}
          className="w-full h-full object-cover"
        />

        {/* Level Badge */}
        <div className="absolute top-2 right-2 z-10">
          <span className="px-2 py-1 bg-black bg-opacity-70 rounded-md text-xs font-medium text-white">
            {courseLevel}
          </span>
        </div>

        {/* Free Badge */}
        {isFree && (
          <div className="absolute top-2 left-2 z-10">
            <span className="px-2 py-1 bg-green-600 rounded-md text-xs font-medium text-white">
              FREE
            </span>
          </div>
        )}
      </div>
      {/* Information Technology Banner */}
      <div className="w-full bg-pink-500 text-center py-1">
        <span className="text-white text-bold font-bold">
          Information Technology
        </span>
      </div>

      {/* WILP Label - Two Lines */}
      <div className="w-full text-center py-1 bg-gray-500 border-b-gray-300">
        <div className="text-white text-sm font-bold">
          <div>Work-Integrated Learning Program</div>
          {/* <div className="font-md  text-bold mt-0.5">
            WILP - {isFree ? "Free" : "Professional Course"}
          </div> */}
        </div>
      </div>

      {/* Course Details */}
      <div className="p-4">
        {/* Course Title */}
        <h3 className="font-bold text-gray-900 text-base line-clamp-1 mb-2">
          {courseTitle}
        </h3>

        {/* Course Description */}
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {courseDescription}
        </p>

        {/* Course Badges */}
        <div className="flex flex-wrap gap-1 mb-3">
          <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-blue-100 text-blue-700 border-blue-200">
            {courseCategory}
          </span>
          <span className="px-2 py-1 rounded-md text-xs font-medium flex items-center border bg-purple-100 text-purple-700 border-purple-200">
            {courseLanguage}
          </span>
        </div>

        {/* Course Meta */}
        <div className="flex items-center justify-between text-sm mb-3 text-gray-600">
          <div className="flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1" />
            <span>{courseSlots} slots</span>
          </div>
          <div className="flex items-center">
            <Users className="w-3.5 h-3.5 mr-1" />
            <span>{course?.enrollments?.length || 0}</span>
          </div>
        </div>

        {/* Price + Button */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="text-lg font-bold text-gray-900">
            {isFree ? "Free" : `₹${coursePrice}`}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleStartLive(courseId)}
              className="flex items-center px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200"
              title="Start Live Class"
            >
              <Play className="w-4 h-4 mr-1" />
              Start Live
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;