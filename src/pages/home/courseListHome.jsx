import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Loader2,
  ArrowRight,
  BookX,
  WifiOff,
} from "lucide-react";

const CourseListHome = () => {
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [isError, setIsError] = useState(false); // ✅ NEW

  const cardsPerRow = 3;
  const [visibleRows, setVisibleRows] = useState(2);
  const visibleCards = visibleRows * cardsPerRow;
  const topRef = useRef(null);

  const navigate = useNavigate();

  /* ================= FETCH COURSES ================= */
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsError(false);
        const res = await fetch(
          "https://apigemtraining.gemstonecommunication.com/api/courses/"
        );

        if (!res.ok) throw new Error("Network error");

        const data = await res.json();
        setCourses(data || []);
      } catch (err) {
        console.error(err);
        setIsError(true); // ✅ NETWORK ERROR
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleCourseClick = (courseName) => {
    navigate(`/interviewDetails/${encodeURIComponent(courseName)}`);
  };

  const toggleExpand = (id) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredCourses = courses.filter((c) =>
    c.course_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-white">
        <Loader2 className="h-10 w-10 animate-spin text-pink-600" />
      </div>
    );
  }

  return (
    <div ref={topRef} className="max-w-7xl mx-auto p-4 pt-16">
      {/* ================= HEADER ================= */}
      <div className="border-b">
        <div className="w-full px-4 py-2 flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 rounded-full bg-pink-600" />
            <h1 className="text-xl md:text-3xl font-bold text-gray-900">
              Interview <span className="text-pink-600">Preparation</span>
            </h1>
          </div>

          <div className="md:ml-auto w-full md:w-80 relative">
            <Search className="absolute left-3 top-3.5 text-gray-400 h-5 w-5" />
            <input
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-500 focus:ring-2 focus:ring-pink-500"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="w-full py-6">

        {/* ❌ NETWORK ERROR */}
        {isError && (
          <div className="min-h-[45vh] flex items-center justify-center">
            <div className="bg-[#fff5f8] border border-pink-200 rounded-3xl px-10 py-14 text-center max-w-lg shadow-lg">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center">
                  <WifiOff className="w-8 h-8 text-pink-600" />
                </div>
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Failed to load resources
              </h3>

              <p className="text-gray-600 text-sm mb-8">
                Network error occurred while loading interview courses.
                <br />
                Please check your connection and try again.
              </p>

              <button
                onClick={() => window.location.reload()}
                className="
                  px-8 py-3 rounded-xl
                  bg-gradient-to-r from-pink-500 to-purple-600
                  text-white font-semibold
                  hover:opacity-90 hover:scale-[1.02]
                  transition-all duration-300
                  shadow-lg
                "
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* 📭 NO COURSES FOUND */}
        {!isError && filteredCourses.length === 0 && (
          <div className="min-h-[45vh] flex items-center justify-center">
            <div className="bg-[#fff5f8] border border-pink-100 rounded-3xl px-10 py-14 text-center max-w-lg shadow-md">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center">
                  <BookX className="w-8 h-8 text-pink-600" />
                </div>
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                No Interview Courses Found
              </h3>

              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                We couldn’t find any interview preparation courses
                {searchTerm && (
                  <>
                    {" "}
                    for{" "}
                    <span className="font-semibold text-pink-600">
                      “{searchTerm}”
                    </span>
                  </>
                )}
                .
              </p>

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="
                    px-8 py-3 rounded-xl
                    bg-gradient-to-r from-pink-500 to-purple-600
                    text-white font-semibold
                    hover:opacity-90 hover:scale-[1.02]
                    transition-all duration-300
                    shadow-lg
                  "
                >
                  Clear Search
                </button>
              )}
            </div>
          </div>
        )}

        {/* ✅ COURSES GRID */}
        {!isError && filteredCourses.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {filteredCourses.slice(0, visibleCards).map((course) => (
                <div
                  key={course._id}
                  onClick={() =>
                    handleCourseClick(course.course_name)
                  }
                  className="
                    group bg-white rounded-2xl border border-gray-100
                    shadow-sm hover:shadow-xl cursor-pointer transition-all
                    p-4 md:p-5 min-h-[150px]
                  "
                >
                  <h2 className="text-lg font-semibold text-gray-900 group-hover:text-pink-600">
                    {course.course_name}
                  </h2>

                  <div className="mt-2">
                    <p className="text-gray-600 text-sm md:text-base line-clamp-2">
                      {course.course_description}
                    </p>
                  </div>

                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-xs text-gray-500 uppercase">
                      Interview Q&A
                    </span>
                    <ArrowRight className="text-pink-600 h-5 w-5" />
                  </div>
                </div>
              ))}
            </div>

            {visibleCards < filteredCourses.length && (
              <div className="text-center mt-8">
                <button
                  onClick={() => setVisibleRows(visibleRows + 2)}
                  className="px-6 py-3 bg-pink-600 text-white rounded-xl font-semibold hover:bg-pink-700"
                >
                  Show More ▼
                </button>
              </div>
            )}

            {visibleRows > 2 &&
              visibleCards >= filteredCourses.length && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => {
                      setVisibleRows(2);
                      topRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                    className="px-6 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-800"
                  >
                    Show Less ▲
                  </button>
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
};

export default CourseListHome;
