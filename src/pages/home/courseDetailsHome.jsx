import React, { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BookOpen,
  CheckCircle2,
} from "lucide-react";

const CourseDetailHome = () => {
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
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block">
            <div className="h-16 w-16 border-4 border-pink-200 rounded-full animate-spin border-t-pink-600" />
            <div className="absolute inset-0 h-16 w-16 border-4 border-purple-200 rounded-full animate-ping opacity-20" />
          </div>
          <p className="mt-4 text-gray-600 font-medium animate-pulse">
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
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-pink-100">
          <div className="h-16 w-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">😕</span>
          </div>
          <p className="text-gray-600 mb-6">{error}</p>

          <Link
            to="/"
            state={{ fromInterview: true }}
            className="inline-block bg-pink-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-pink-700 transition-all transform hover:scale-105"
          >
            ← Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* ================= FLOATING HEADER ================= */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-pink-100 shadow-lg">
        {/* Progress Bar */}
        <div
          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />

        <div className="mx-auto px-4 py-4 flex items-center gap-3">
          {/* ⭐ BACK BUTTON */}
          <Link
            to="/"
            state={{ fromInterview: true }}
            className="group flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-all hover:gap-3 px-3 py-2 rounded-xl hover:bg-pink-50"
          >
            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
            <span className="hidden md:inline font-medium">
              Back to Courses
            </span>
          </Link>

          <div className="hidden md:block h-8 w-px bg-gradient-to-b from-transparent via-pink-300 to-transparent" />

          {/* Course Title */}
          <div className="flex-1 flex items-center gap-3">
            {/* <div className="h-10 w-10 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
              <BookOpen className="h-5 w-5 text-white" />
            </div> */}
            <div>
              <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent truncate">
                {decodedCourseName}
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Master the concepts
              </p>
            </div>
          </div>

          {/* Question Count Badge */}
          <div className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold text-sm shadow-lg flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span>{questions.length}</span>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP LAYOUT ================= */}
      <div className="hidden md:flex justify-center w-full px-4 py-10">
        <div className="w-full max-w-[1300px] flex gap-8">
          {/* LEFT QUESTION LIST */}
          <div className="w-[32%]">
            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-pink-100 overflow-hidden sticky top-28">
              <div className="px-6 py-5 bg-gradient-to-r from-pink-500 to-purple-500">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Interview Questions
                </h3>
                <p className="text-pink-100 text-sm mt-1">
                  Click to view answers
                </p>
              </div>

              <div className="max-h-[650px] overflow-y-auto custom-scrollbar">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    ref={(el) => (questionRefs.current[q.id] = el)}
                    onClick={() => setSelectedQuestion(q)}
                    className={`w-full flex gap-4 px-6 py-5 border-b border-pink-50 text-left transition-all duration-200 group relative
              ${
                selectedQuestion?.id === q.id
                  ? "bg-gradient-to-r from-pink-50 to-purple-50"
                  : "hover:bg-pink-50/50"
              }`}
                    style={{
                      animation: `slideIn 0.3s ease-out ${idx * 0.04}s both`,
                    }}
                  >
                    {selectedQuestion?.id === q.id && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-pink-500 to-purple-500" />
                    )}

                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold shadow-lg transition-all duration-200
                ${
                  selectedQuestion?.id === q.id
                    ? "bg-gradient-to-br from-pink-500 to-purple-500 text-white scale-110"
                    : "bg-gray-200 text-gray-700 group-hover:scale-105"
                }`}
                    >
                      {q.index}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-medium leading-snug line-clamp-2 group-hover:text-pink-600 transition-colors">
                        {q.question}
                      </p>
                      {selectedQuestion?.id === q.id && (
                        <span className="mt-2 flex items-center gap-1 text-xs text-pink-600">
                          <CheckCircle2 className="h-3 w-3" /> Selected
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT ANSWER PANEL */}
          <div className="w-[68%]">
            {selectedQuestion && (
              <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-pink-100 p-10 animate-fadeIn">
                {/* Question Header */}
                <div className="mb-8">
                  <div className="flex items-start gap-5 mb-4">
                    <div className="h-14 w-14 bg-gradient-to-br from-pink-500 to-purple-500 text-white font-bold rounded-xl flex items-center justify-center text-xl shadow-lg">
                      Q{selectedQuestion.index}
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 leading-snug">
                      {selectedQuestion.question}
                    </h2>
                  </div>
                  <div className="h-1 w-24 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full" />
                </div>

                {/* Answer Section */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl p-8 shadow-inner">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-xl flex items-center justify-center font-bold shadow-lg">
                      A
                    </div>
                    <span className="font-bold text-green-800 text-xl">
                      Answer
                    </span>
                  </div>

                  <p className="text-gray-800 text-lg leading-relaxed whitespace-pre-line">
                    {selectedQuestion.answer}
                  </p>
                </div>

                {/* Bottom navigation */}
                <div className="flex gap-4 mt-10 pt-6 border-t border-pink-100">
                  <button
                    onClick={() => {
                      const index = questions.findIndex(
                        (q) => q.id === selectedQuestion.id
                      );
                      if (index > 0) setSelectedQuestion(questions[index - 1]);
                    }}
                    className="flex-1 py-3 rounded-xl bg-pink-100 text-pink-700 font-medium hover:bg-pink-200 hover:shadow-xl transition disabled:opacity-50"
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
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white font-medium shadow-lg hover:shadow-2xl hover:scale-[1.03] transition disabled:opacity-50"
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
      <div className="md:hidden px-4 py-6 space-y-4">
        {questions.map((q, idx) => {
          const open = expandedMobile === q.id;

          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl border-2 border-pink-100 shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl"
              style={{
                animation: `slideUp 0.4s ease-out ${idx * 0.08}s both`,
              }}
            >
              <button
                onClick={() => setExpandedMobile(open ? null : q.id)}
                className="w-full flex items-start gap-4 px-5 py-5 text-left"
              >
                <div
                  className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-lg transition-all duration-300 ${
                    open
                      ? "bg-gradient-to-br from-pink-500 to-purple-500 text-white scale-110"
                      : "bg-gradient-to-br from-pink-100 to-purple-100 text-pink-700"
                  }`}
                >
                  {q.index}
                </div>

                <span className="flex-1 font-semibold text-gray-900 leading-snug pr-2">
                  {q.question}
                </span>

                <div
                  className={`shrink-0 transition-transform duration-300 ${
                    open ? "rotate-180" : ""
                  }`}
                >
                  {open ? (
                    <ChevronUp className="text-pink-600 h-6 w-6" />
                  ) : (
                    <ChevronDown className="text-gray-400 h-6 w-6" />
                  )}
                </div>
              </button>

              <div
                className={`transition-all duration-300 overflow-hidden ${
                  open ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="px-5 pb-5 pt-2">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-5 shadow-inner">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-9 w-9 bg-gradient-to-br from-green-500 to-emerald-500 text-white rounded-xl flex items-center justify-center font-bold shadow-lg">
                        A
                      </div>
                      <span className="font-bold text-green-800">Answer</span>
                    </div>

                    <p className="text-gray-800 text-base leading-relaxed whitespace-pre-line">
                      {q.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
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
      `}</style>
    </div>
  );
};

export default CourseDetailHome;
