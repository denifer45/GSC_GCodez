// src/components/Courses/CoursesSection.jsx
import React from "react";
import { motion, } from "framer-motion";
import { BookX } from "lucide-react";
import CourseCard from "./CourseCard";

const CoursesSection = ({
  filteredCourses,
  isAuthenticated,
  hasRole,
  isStudentEnrolled,
  isRecentlyEnrolled,
  handleEnroll,
  handleGoToCourse,
}) => {

  const sortedCourses = [...filteredCourses].sort((a, b) => {
    return new Date(a.startDate) - new Date(b.startDate);
  });


  return (
  <>
    {sortedCourses.length === 0 ? (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5 }}
    className="min-h-[55vh] flex items-center justify-center px-4"
  >
    <div className="bg-[#fff5f8] rounded-3xl px-10 py-14 text-center max-w-lg w-full border border-pink-100 shadow-md">
      
      {/* Icon */}
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center">
          <BookX className="w-8 h-8 text-pink-600" />

        </div>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        No Courses Found
      </h2>

      {/* Subtitle */}
      <p className="text-gray-600 text-sm leading-relaxed mb-8">
        There are currently no courses available for this category.
        <br />
        Please try again later or explore other categories.
      </p>

      {/* Action */}
      <button
        onClick={() => window.location.reload()}
        className="
          px-8 py-3 rounded-xl
          bg-linear-to-r from-[#E50077] to-[#9912F9]
          text-white font-semibold
          hover:opacity-90 hover:scale-[1.02]
          transition-all duration-300
          shadow-lg
        "
      >
        Refresh Courses
      </button>
    </div>
  </motion.div>
) : (

      /* ================= COURSES GRID ================= */
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        layout
      >
        {sortedCourses.map((course, index) => {
          const courseId = course._id || course.courseId;

          return (
            <motion.div
              key={courseId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <CourseCard
                course={course}
                isStudent={isAuthenticated && hasRole("Student")}
                isEnrolled={
                  isAuthenticated &&
                  hasRole("Student") &&
                  isStudentEnrolled(courseId)
                }
                recentlyEnrolled={isRecentlyEnrolled(courseId)}
                handleEnroll={handleEnroll}
                handleGoToCourse={handleGoToCourse}
              />
            </motion.div>
          );
        })}
      </motion.div>
    )}
  </>
);

};

export default CoursesSection;
