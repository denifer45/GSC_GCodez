// src/pages/Trainer/CourseManagement.jsx
import React, { useState } from "react";
import { BookOpen } from "lucide-react";
import CourseCard from "../../components/cards/CourseCard";
import { useGetTrainerCourseById } from "../../hooks/mutations/useCourse";
import { useAuthStore } from "../../stores/authStore";

const CourseManagement = ({ userRole = "trainer" }) => {
  const { user } = useAuthStore();
  const { data, isLoading, isError } = useGetTrainerCourseById(user.id);

  // Ensure data is properly extracted
  const courses = data?.data || [];

  console.log(courses, "COURSES DATA");

  // Generate badges for course card
  const getCourseBadges = (course) => {
    return [
      { text: course.category, color: "blue", icon: "Layers" },
      { text: course.language, color: "purple", icon: "Globe" },
      {
        text: `${course.timeSlots?.length || 0} slots`,
        color: "orange",
        icon: "Clock",
      },
    ];
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Course Management
          </h2>
          <p className="text-gray-600">View all available courses</p>
        </div>
      </div>

      {/* Loading state */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden animate-pulse"
            >
              <div className="h-48 w-full bg-gray-200"></div>
              <div className="p-6">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="flex justify-between">
                  <div className="h-10 w-24 bg-gray-200 rounded"></div>
                  <div className="h-10 w-24 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-10">
          <p className="text-red-500">Failed to load courses</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-10">
          <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No courses yet</h3>
          <p className="text-gray-500">No courses available at the moment</p>
        </div>
      ) : (
        // Map over courses and render individual CourseCard components
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              mode="instructor" // Set to instructor mode for trainer view
              badges={getCourseBadges(course)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
