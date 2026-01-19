import React, { useState, useMemo } from "react";
import { X, Search, Check, Filter } from "lucide-react";

const CourseFilterModal = ({
  isOpen,
  onClose,
  courses,
  selectedCourses,
  onCourseSelect,
  onClear,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  // Filter courses based on search
  const filteredCourses = useMemo(() => {
    return courses.filter(
      (course) =>
        course.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.courseId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.level?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [courses, searchTerm]);

  // Handle select all/none
  const handleSelectAll = () => {
    const allCourseIds = courses.map((c) => c.value);
    if (selectedCourses.length === allCourseIds.length) {
      // If all selected, clear all
      onClear();
    } else {
      // Otherwise select all
      allCourseIds.forEach((courseId) => {
        if (!selectedCourses.includes(courseId)) {
          onCourseSelect(courseId);
        }
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Filter className="text-blue-600" size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Filter by Courses
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Select courses to filter Associates
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search courses by name, ID, or level..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Select All Button */}
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={handleSelectAll}
            className="w-full px-4 py-2.5 text-sm font-medium text-blue-600 border-2 border-blue-200 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
          >
            {selectedCourses.length === courses.length && courses.length > 0 ? (
              <>
                <X size={16} />
                Deselect All Courses
              </>
            ) : (
              <>
                <Check size={16} />
                Select All Courses
              </>
            )}
          </button>
        </div>

        {/* Courses List */}
        <div className="overflow-y-auto max-h-[40vh]">
          {filteredCourses.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-400 text-4xl mb-3">📚</div>
              <p className="text-gray-500">No courses found</p>
              <p className="text-sm text-gray-400 mt-1">
                Try a different search term
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredCourses.map((course) => {
                const isSelected = selectedCourses.includes(course.value);

                return (
                  <label
                    key={course.value}
                    className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${
                      isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="relative flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onCourseSelect(course.value)}
                          className="sr-only"
                        />
                        <div
                          className={`w-5 h-5 border rounded flex items-center justify-center transition-colors ${
                            isSelected
                              ? "bg-blue-600 border-blue-600"
                              : "border-gray-300"
                          }`}
                        >
                          {isSelected && (
                            <Check size={14} className="text-white" />
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`font-medium truncate ${
                              isSelected ? "text-blue-900" : "text-gray-900"
                            }`}
                          >
                            {course.label}
                          </span>
                          {course.level && (
                            <span
                              className={`px-2 py-0.5 text-xs rounded-full ${
                                isSelected
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {course.level}
                            </span>
                          )}
                        </div>

                        {course.courseId && (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-500">ID:</span>
                            <code className="px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded text-xs font-mono">
                              {course.courseId}
                            </code>
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className={`text-xs px-2 py-1 rounded-full ml-3 flex-shrink-0 ${
                        isSelected
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {isSelected ? "✓ Selected" : "Click to select"}
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-700">
              <span className="font-medium text-gray-900">
                {selectedCourses.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-gray-900">
                {courses.length}
              </span>{" "}
              courses selected
            </div>

            <button
              onClick={onClear}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={selectedCourses.length === 0}
            >
              Clear Selection
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:shadow transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseFilterModal;
