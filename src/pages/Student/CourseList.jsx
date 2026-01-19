import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, ArrowRight } from "lucide-react";

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch(
          "https://apigemtraining.gemstonecommunication.com/api/courses/"
        );
        const data = await res.json();
        setCourses(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleCourseClick = (courseName) => {
    navigate(`/student/courses/${encodeURIComponent(courseName)}`);
  };

  const filteredCourses = courses.filter((c) =>
    c.course_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-white">
        <Loader2 className="h-10 w-10 animate-spin text-pink-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full ">
      {/* ================= HEADER ================= */}
      <div className="border-b">
        <div className="w-full px-4 sm:px-4 py-1 md:py-2 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 rounded-full bg-pink-600" />
            <h1 className="text-xl md:text-3xl font-bold text-gray-900">
              Interview <span className="text-pink-600">Preparation</span>
            </h1>
          </div>

          <div className="md:ml-auto w-full md:w-80 relative">
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <input
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 focus:outline-none"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ================= GRID ================= */}
      <div className="w-full px-4 sm:px-6 py-6">
        <div
          className="
            grid
            grid-cols-2
            md:grid-cols-2
            lg:grid-cols-3
            gap-4 md:gap-6
          "
        >
          {filteredCourses.map((course, index) => (
            <div
              key={course._id}
              onClick={() => handleCourseClick(course.course_name)} // ✅ FIXED: Added course name parameter
              style={{ animationDelay: `${index * 70}ms` }}
              className="
                group relative
                bg-white rounded-2xl
                border border-gray-100
                shadow-sm hover:shadow-xl
                cursor-pointer
                transition-all

                /* ✅ Mobile-only animation */
                animate-[slideUp_0.5s_ease-out_forwards]
                md:animate-none
                min-h-[130px] md:min-h-[200px]
                active:scale-95
              "
            >
              {/* Accent strip */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-pink-300 rounded-t-2xl" />

              <div className="p-3 md:p-5 flex flex-col h-full justify-between">
                {/* Title */}
                <h2 className="text-[18px] md:text-lg font-semibold leading-tight text-gray-900 group-hover:text-pink-600">
                  {course.course_name}
                </h2>

                {/* Description – DESKTOP ONLY */}
                <p className="hidden md:block mt-2 text-gray-600 line-clamp-3 flex-1">
                  {course.course_description}
                </p>

                {/* Footer – MOBILE + DESKTOP */}
                <div className="mt-4 md:mt-6 flex items-center justify-between">
                  <span className="text-[12px] md:text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Interview Q&A
                  </span>
                  <ArrowRight className="h-4 w-4 md:h-5 md:w-5 text-pink-600 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCourses.length === 0 && (
          <div className="text-center py-14">
            <p className="text-gray-500 text-lg">No courses found</p>
          </div>
        )}
      </div>

      {/* ✅ MOBILE ANIMATION KEYFRAMES */}
      <style>
        {`
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
};

export default CourseList;
