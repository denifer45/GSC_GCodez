import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";
import coursesData from "../../data/Courses";


const ITEMS_PER_PAGE = 8;

/* ================= DESKTOP LANGUAGE FILTER ================= */
function LanguageFilter({ languages, selectedLanguage, onChange }) {
  return (
    <div className="hidden md:flex justify-center gap-4 mb-6">
      {languages.map((lang) => (
        <button
          key={lang}
          onClick={() => onChange(lang)}
          className={`px-4 py-2 rounded-full font-bold ${selectedLanguage === lang
              ? "bg-pink-600 text-white"
              : "bg-gray-200 text-gray-700"
            }`}
        >
          {lang}
        </button>
      ))}
    </div>
  );
}

/* ================= MOBILE LANGUAGE FILTER ================= */
function MobileLanguageFilter({ languages, selectedLanguage, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden w-full max-w-md mx-auto mb-4 relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full bg-white border rounded-lg px-4 py-3
        flex justify-between items-center font-semibold"
      >
        <span>{selectedLanguage}</span>
        <FaChevronDown className={`transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute w-full bg-white border rounded-lg shadow-lg mt-2 z-50">
          {languages.map((lang) => (
            <div
              key={lang}
              onClick={() => {
                onChange(lang);
                setOpen(false);
              }}
              className={`px-4 py-3 cursor-pointer text-sm font-medium
                ${selectedLanguage === lang
                  ? "bg-pink-600 text-white"
                  : "hover:bg-gray-100"
                }`}
            >
              {lang}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= DESKTOP CATEGORY FILTER ================= */
function CategoryFilter({ categories, selectedCategory, onChange }) {
  return (
    <div className="hidden md:flex flex-wrap justify-center gap-4 mb-4">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition-all
            ${selectedCategory === cat
              ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg"
              : "bg-gray-100 hover:bg-gray-200"
            }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

/* ================= MOBILE CATEGORY FILTER ================= */
function MobileCategoryFilter({ categories, selectedCategory, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden w-full max-w-md mx-auto mb-6 relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full bg-white border rounded-lg px-4 py-3
        flex justify-between items-center font-semibold"
      >
        <span>{selectedCategory}</span>
        <FaChevronDown className={`transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute w-full bg-white border rounded-lg shadow-lg mt-2 z-50">
          {categories.map((cat) => (
            <div
              key={cat}
              onClick={() => {
                onChange(cat);
                setOpen(false);
              }}
              className={`px-4 py-3 cursor-pointer text-sm font-medium
                ${selectedCategory === cat
                  ? "bg-pink-600 text-white"
                  : "hover:bg-gray-100"
                }`}
            >
              {cat}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= COURSE CARD ================= */
function CourseCard({ c }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl shadow-md flex flex-col"
    >
      <div className="h-48 p-2 relative">
        <img src={c.image} alt={c.title} className="w-full h-full object-contain" />
        <span className="absolute top-3 right-3 px-3 py-1 text-xs rounded-full bg-green-600 text-white">
          {c.level}
        </span>
         <span className="absolute top-3 left-3 px-3 py-1 text-xs rounded-full bg-red-600 text-white">
          {c.badge}
        </span>
      </div>

      <div className="text-center mb-2">
        <div className="bg-pink-500 py-1 font-bold text-white">
          Information Technology
        </div>
        <div className="bg-gray-500 py-1 text-sm font-bold text-white">
          Work – Integrated Learning Program
        </div>
      </div>

      <p className="text-center font-bold text-green-900">{c.language}</p>

      <div className="px-3 mt-1">
        <span className="text-sm px-3 py-1 font-semibold rounded-full bg-cyan-100 text-blue-900">
          {c.category}
        </span>
      </div>

      <p className="text-sm text-gray-600 px-3 mt-2 font-semibold">
        {c.title}
      </p>

      <div className="flex justify-between items-center p-3 mt-auto">
        {/* <span className="text-xl font-bold text-green-600"> */}
        <span
    className={`text-xl font-bold ${
      c.price.toLowerCase() === "free"
        ? "text-green-600"
        : "text-black-700"
    }`}
  >
          {c.price}</span>
        <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold">
          Coming Soon
        </button>
      </div>
    </motion.div>
  );
}

/* ================= MAIN COMPONENT ================= */
export default function Courses() {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const languages = ["English", "Tamil"];
  const categories = [
    "All", "Frontend", "Backend", "Cloud", "Language",
    "Database", "Mobile", "DevOps", "Analytics", "Data", "Enterprise"
  ];

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const filteredCourses = coursesData.filter((c) => {
    const langMatch = c.level === selectedLanguage;
    const catMatch =
      selectedCategory === "All" ||
      c.category?.toLowerCase().includes(selectedCategory.toLowerCase());
    return langMatch && catMatch;
  });

  const toggleVisibleCount = () => {
    if (visibleCount < filteredCourses.length) {
      setVisibleCount((p) => Math.min(p + ITEMS_PER_PAGE, filteredCourses.length));
    } else {
      setVisibleCount(ITEMS_PER_PAGE);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-5xl font-bold text-center text-pink-600 mb-6">
        Other Tech Courses
      </h2>

      {/* FILTERS */}
      <div className="flex flex-col items-center gap-3 mb-6">
        <MobileLanguageFilter
          languages={languages}
          selectedLanguage={selectedLanguage}
          onChange={handleLanguageChange}
        />
        <MobileCategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onChange={handleCategoryChange}
        />

        <LanguageFilter
          languages={languages}
          selectedLanguage={selectedLanguage}
          onChange={handleLanguageChange}
        />
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onChange={handleCategoryChange}
        />
      </div>

      {/* COURSES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredCourses.length > 0 ? (
          filteredCourses.slice(0, visibleCount).map((c) => (
            <CourseCard key={c.id} c={c} />
          ))
        ) : (
          <div className="col-span-full text-center py-16 text-gray-500">
            Records not found
          </div>
        )}
      </div>

      {/* SHOW MORE / LESS */}
      {filteredCourses.length > ITEMS_PER_PAGE && (
        <motion.div
          className="flex justify-center mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.button
            onClick={toggleVisibleCount}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className={`flex items-center gap-3 px-8 py-3 rounded-full font-semibold shadow-lg
        ${visibleCount < filteredCourses.length
                ? "bg-pink-600 text-white"
                : "bg-purple-500 text-white"
              }`}
          >
            {visibleCount < filteredCourses.length ? (
              <>
                Show More Courses
                <FaChevronDown className="text-lg" />
              </>
            ) : (
              <>
                Show Less Courses
                <FaChevronDown className="text-lg rotate-180" />
              </>
            )}
          </motion.button>
        </motion.div>
      )}

    </section>
  );
}
