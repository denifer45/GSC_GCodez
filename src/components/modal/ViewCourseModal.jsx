// src/components/modals/ViewCourseModal.jsx
import React, { useEffect } from "react";

const ViewCourseModal = ({ course, isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [isOpen]);

  if (!isOpen || !course) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-900">{course.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Course ID:
              </label>
              <p className="text-gray-900 font-mono">{course.courseId}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Description:
              </label>
              <p className="text-gray-900 mt-1">{course.description}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Category:
              </label>
              <p className="text-gray-900">{course.category}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Level:
              </label>
              <p className="text-gray-900">{course.level}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Type:</label>
              <span
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ml-2 ${
                  course.freeOrPaid === "free"
                    ? "bg-green-100 text-green-800"
                    : "bg-orange-100 text-orange-800"
                }`}
              >
                {course.freeOrPaid}
              </span>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Duration:
              </label>
              <p className="text-gray-900">{course.duration}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Associate:
              </label>
              <p className="text-gray-900">
                {course.students?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewCourseModal;
