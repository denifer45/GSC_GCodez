import React, { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  ChevronLeft, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  BookOpen, 
  CheckCircle2 
} from "lucide-react";

const CourseDetail = () => {
  const { courseName } = useParams();
  const decodedCourseName = decodeURIComponent(courseName);

  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [expandedMobile, setExpandedMobile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  const questionRefs = useRef({});

  /* ======================
        FETCH QUESTIONS
  ====================== */
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `https://apigemtraining.gemstonecommunication.com/api/interviews/course/${encodeURIComponent(
            decodedCourseName
          )}`
        );

        if (!res.ok) throw new Error("Failed to fetch questions");

        const data = await res.json();

        const formatted = data.map((q, index) => ({
          id: q._id || index,
          index: index + 1,
          question: q.question,
          answer: q.answer,
        }));

        setQuestions(formatted);
        setSelectedQuestion(formatted[0] || null);
        setError(null);
      } catch {
        setError("Unable to load interview questions");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [decodedCourseName]);

  /* ======================
        PROGRESS TRACKING
  ====================== */
  useEffect(() => {
    if (questions.length > 0 && selectedQuestion) {
      setProgress((selectedQuestion.index / questions.length) * 100);
    }
  }, [selectedQuestion, questions.length]);

  /* ======================
        AUTO SCROLL DESKTOP
  ====================== */
  useEffect(() => {
    if (selectedQuestion && questionRefs.current[selectedQuestion.id]) {
      questionRefs.current[selectedQuestion.id].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedQuestion]);

  /* ======================
              LOADING
  ====================== */
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="relative inline-block">
            <div className="h-12 w-12 sm:h-16 sm:w-16 border-4 border-pink-200 rounded-full animate-spin border-t-pink-600" />
            <div className="absolute inset-0 h-12 w-12 sm:h-16 sm:w-16 border-4 border-purple-200 rounded-full animate-ping opacity-20" />
          </div>
          <p className="mt-4 text-gray-600 font-medium animate-pulse text-sm sm:text-base">
            Loading questions...
          </p>
        </div>
      </div>
    );
  }

  /* ======================
              ERROR
  ====================== */
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-md w-full text-center border border-pink-100">
          <div className="h-14 w-14 sm:h-16 sm:w-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl sm:text-3xl">😕</span>
          </div>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">{error}</p>

          <Link
            to="/student/courses"
            state={{ fromInterview: true }}
            className="inline-block bg-pink-600 text-white px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-medium hover:bg-pink-700 transition-all transform hover:scale-105 text-sm sm:text-base"
          >
            ← Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* ================= HEADER ================= */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-pink-100 shadow-lg">
        {/* Progress Bar */}
        <div
          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />

        <div className="mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
          {/* BACK BUTTON */}
          <Link
            to="/student/courses"
            state={{ fromInterview: true }}
            className="group flex items-center gap-1 sm:gap-2 text-gray-600 hover:text-pink-600 transition-all hover:gap-2 sm:hover:gap-3 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl hover:bg-pink-50"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:-translate-x-1" />
            <span className="hidden sm:inline font-medium text-sm sm:text-base">
              Back to Courses
            </span>
          </Link>

          <div className="hidden md:block h-6 sm:h-8 w-px bg-gradient-to-b from-transparent via-pink-300 to-transparent" />

          {/* Course Title */}
          <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg md:text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent truncate">
                {decodedCourseName}
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Master the concepts
              </p>
            </div>
          </div>

          {/* Question Count Badge */}
          <div className="px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold text-xs sm:text-sm shadow-lg flex items-center gap-1 sm:gap-2 shrink-0">
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>{questions.length}</span>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP & TABLET LAYOUT ================= */}
      <div className="hidden lg:flex justify-center w-full px-4 sm:px-6 py-6 sm:py-10">
        <div className="w-full max-w-[1400px] flex gap-6 lg:gap-8">
          {/* LEFT QUESTION LIST */}
          <div className="w-full lg:w-[32%] xl:w-[30%]">
            <div className="bg-white/90 backdrop-blur-md rounded-xl lg:rounded-2xl shadow-xl border border-pink-100 overflow-hidden sticky top-24 lg:top-28">
              <div className="px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-r from-pink-500 to-purple-500">
                <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
                  <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
                  Interview Questions
                </h3>
                <p className="text-pink-100 text-xs sm:text-sm mt-1">
                  Click to view answers
                </p>
              </div>

              <div className="max-h-[60vh] lg:max-h-[650px] overflow-y-auto custom-scrollbar">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    ref={(el) => (questionRefs.current[q.id] = el)}
                    onClick={() => setSelectedQuestion(q)}
                    className={`w-full flex gap-3 sm:gap-4 px-4 sm:px-6 py-3 sm:py-5 border-b border-pink-50 text-left transition-all duration-200 group relative
                      ${
                        selectedQuestion?.id === q.id
                          ? "bg-gradient-to-r from-pink-50 to-purple-50"
                          : "hover:bg-pink-50/50"
                      }`}
                  >
                    {selectedQuestion?.id === q.id && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-pink-500 to-purple-500" />
                    )}

                    <div
                      className={`h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm shadow-lg transition-all duration-200 shrink-0
                        ${
                          selectedQuestion?.id === q.id
                            ? "bg-gradient-to-br from-pink-500 to-purple-500 text-white scale-110"
                            : "bg-gray-200 text-gray-700 group-hover:scale-105"
                        }`}
                    >
                      {q.index}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-medium text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-pink-600 transition-colors break-words">
                        {q.question}
                      </p>
                      {selectedQuestion?.id === q.id && (
                        <span className="mt-1 sm:mt-2 flex items-center gap-1 text-xs text-pink-600">
                          <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Selected
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT ANSWER PANEL */}
          <div className="flex-1 lg:w-[68%] xl:w-[70%]">
            {selectedQuestion && (
              <div className="bg-white/90 backdrop-blur-md rounded-xl lg:rounded-2xl shadow-xl border border-pink-100 p-4 sm:p-6 lg:p-8 xl:p-10 animate-fadeIn max-h-[calc(100vh-140px)] overflow-y-auto custom-scrollbar">
                {/* Question Header */}
                <div className="mb-6 sm:mb-8">
                  <div className="flex items-start gap-3 sm:gap-4 lg:gap-5 mb-3 sm:mb-4">
                    <div className="h-10 w-10 sm:h-12 sm:w-12 lg:h-14 lg:w-14 bg-gradient-to-br from-pink-500 to-purple-500 text-white font-bold rounded-lg sm:rounded-xl flex items-center justify-center text-lg sm:text-xl shadow-lg shrink-0">
                      Q{selectedQuestion.index}
                    </div>
                    <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-gray-900 leading-snug break-words">
                      {selectedQuestion.question}
                    </h2>
                  </div>
                  <div className="h-1 w-16 sm:w-20 lg:w-24 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full" />
                </div>

                {/* Answer Section */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl lg:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-inner">
                  <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                    <div className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-lg sm:rounded-xl flex items-center justify-center font-bold text-sm sm:text-base shadow-lg shrink-0">
                      A
                    </div>
                    <span className="font-bold text-green-800 text-base sm:text-lg lg:text-xl">
                      Answer
                    </span>
                  </div>

                  <p className="text-gray-800 text-sm sm:text-base lg:text-lg leading-relaxed whitespace-pre-line break-words">
                    {selectedQuestion.answer}
                  </p>
                </div>

                {/* Bottom navigation */}
                <div className="flex gap-3 sm:gap-4 mt-6 sm:mt-8 lg:mt-10 pt-4 sm:pt-5 lg:pt-6 border-t border-pink-100">
                  <button
                    onClick={() => {
                      const index = questions.findIndex(
                        (q) => q.id === selectedQuestion.id
                      );
                      if (index > 0) setSelectedQuestion(questions[index - 1]);
                    }}
                    className="flex-1 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-pink-100 text-pink-700 font-medium hover:bg-pink-200 hover:shadow-xl transition disabled:opacity-50 text-sm sm:text-base"
                    disabled={selectedQuestion.index === 1}
                  >
                    ← Previous
                  </button>

                  <button
                    onClick={() => {
                      const index = questions.findIndex(
                        (q) => q.id === selectedQuestion.id
                      );
                      if (index < questions.length - 1)
                        setSelectedQuestion(questions[index + 1]);
                    }}
                    className="flex-1 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white font-medium shadow-lg hover:shadow-2xl hover:scale-[1.03] transition disabled:opacity-50 text-sm sm:text-base"
                    disabled={selectedQuestion.index === questions.length}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= TABLET & SMALL DESKTOP (768px - 1023px) ================= */}
      <div className="hidden md:flex lg:hidden justify-center w-full px-4 sm:px-6 py-6 sm:py-8">
        <div className="w-full max-w-6xl flex gap-6">
          {/* LEFT QUESTION LIST */}
          <div className="w-2/5">
            <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-xl border border-pink-100 overflow-hidden sticky top-24">
              <div className="px-4 sm:px-5 py-4 bg-gradient-to-r from-pink-500 to-purple-500">
                <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
                  <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
                  Questions
                </h3>
                <p className="text-pink-100 text-xs sm:text-sm mt-1">
                  Click to view
                </p>
              </div>

              <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                {questions.map((q) => (
                  <button
                    key={q.id}
                    ref={(el) => (questionRefs.current[q.id] = el)}
                    onClick={() => setSelectedQuestion(q)}
                    className={`w-full flex gap-3 px-4 py-3 border-b border-pink-50 text-left transition-all duration-200 group relative
                      ${
                        selectedQuestion?.id === q.id
                          ? "bg-gradient-to-r from-pink-50 to-purple-50"
                          : "hover:bg-pink-50/50"
                      }`}
                  >
                    {selectedQuestion?.id === q.id && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-pink-500 to-purple-500" />
                    )}

                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shadow-lg transition-all duration-200 shrink-0
                        ${
                          selectedQuestion?.id === q.id
                            ? "bg-gradient-to-br from-pink-500 to-purple-500 text-white scale-110"
                            : "bg-gray-200 text-gray-700 group-hover:scale-105"
                        }`}
                    >
                      {q.index}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-medium text-sm leading-snug line-clamp-2 group-hover:text-pink-600 transition-colors break-words">
                        {q.question}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT ANSWER PANEL */}
          <div className="flex-1">
            {selectedQuestion && (
              <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-xl border border-pink-100 p-4 sm:p-6 animate-fadeIn max-h-[calc(100vh-140px)] overflow-y-auto custom-scrollbar">
                {/* Question Header */}
                <div className="mb-6">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="h-10 w-10 bg-gradient-to-br from-pink-500 to-purple-500 text-white font-bold rounded-lg flex items-center justify-center text-lg shadow-lg shrink-0">
                      Q{selectedQuestion.index}
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug break-words">
                      {selectedQuestion.question}
                    </h2>
                  </div>
                  <div className="h-1 w-20 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full" />
                </div>

                {/* Answer Section */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-4 sm:p-6 shadow-inner">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-8 w-8 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-lg flex items-center justify-center font-bold text-sm shadow-lg shrink-0">
                      A
                    </div>
                    <span className="font-bold text-green-800 text-lg">
                      Answer
                    </span>
                  </div>

                  <p className="text-gray-800 text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">
                    {selectedQuestion.answer}
                  </p>
                </div>

                {/* Bottom navigation */}
                <div className="flex gap-3 mt-6 pt-4 border-t border-pink-100">
                  <button
                    onClick={() => {
                      const index = questions.findIndex(
                        (q) => q.id === selectedQuestion.id
                      );
                      if (index > 0) setSelectedQuestion(questions[index - 1]);
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-pink-100 text-pink-700 font-medium hover:bg-pink-200 hover:shadow-xl transition disabled:opacity-50 text-sm"
                    disabled={selectedQuestion.index === 1}
                  >
                    ← Previous
                  </button>

                  <button
                    onClick={() => {
                      const index = questions.findIndex(
                        (q) => q.id === selectedQuestion.id
                      );
                      if (index < questions.length - 1)
                        setSelectedQuestion(questions[index + 1]);
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 text-white font-medium shadow-lg hover:shadow-2xl hover:scale-[1.03] transition disabled:opacity-50 text-sm"
                    disabled={selectedQuestion.index === questions.length}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= MOBILE VIEW ================= */}
      <div className="md:hidden">
        <div className="px-3 sm:px-4 py-4 sm:py-6 space-y-3 sm:space-y-4">
          {questions.map((q, idx) => {
            const open = expandedMobile === q.id;

            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl border-2 border-pink-100 shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl"
              >
                <button
                  onClick={() => setExpandedMobile(open ? null : q.id)}
                  className="w-full flex items-start gap-3 px-4 py-4 text-left active:bg-pink-50/30"
                >
                  <div
                    className={`shrink-0 h-8 w-8 sm:h-10 sm:w-10 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm shadow-lg transition-all duration-300 ${
                      open
                        ? "bg-gradient-to-br from-pink-500 to-purple-500 text-white scale-110"
                        : "bg-gradient-to-br from-pink-100 to-purple-100 text-pink-700"
                    }`}
                  >
                    {q.index}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 leading-snug text-sm sm:text-base break-words pr-6 line-clamp-2">
                      {q.question}
                    </p>
                  </div>

                  <div className="shrink-0 ml-1">
                    <div
                      className={`transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                      }`}
                    >
                      {open ? (
                        <ChevronUp className="text-pink-600 h-4 w-4 sm:h-5 sm:w-5" />
                      ) : (
                        <ChevronDown className="text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
                      )}
                    </div>
                  </div>
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    open ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-4 pb-4 pt-2">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 shadow-inner">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-7 w-7 sm:h-8 sm:w-8 bg-gradient-to-br from-green-500 to-emerald-500 text-white rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm shadow-lg shrink-0">
                          A
                        </div>
                        <span className="font-bold text-green-800 text-base sm:text-lg">
                          Answer
                        </span>
                      </div>

                      <p className="text-gray-800 text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">
                        {q.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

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

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: #fce7f3;
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #ec4899, #a855f7);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #db2777, #9333ea);
        }

        /* Responsive line clamp */
        .line-clamp-2 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }

        /* Break words for long text */
        .break-words {
          overflow-wrap: break-word;
          word-break: break-word;
        }
      `}</style>
    </div>
  );
};

export default CourseDetail;