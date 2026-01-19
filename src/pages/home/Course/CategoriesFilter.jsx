// src/components/Courses/CategoriesFilter.jsx
import React from "react";

const CategoriesFilter = ({
  activeTab,
  setActiveTab,
  allCategories,
  showMobileDropdown,
  setShowMobileDropdown,
  showTamilOnly = false,
  setShowTamilOnly,
}) => {
  return (
    <div className="bg-gray-50 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4">
        {/* Mobile Dropdown */}
        <div className="lg:hidden mb-6 relative">
          <button
            onClick={() => setShowMobileDropdown((prev) => !prev)}
            className="w-full bg-white border border-gray-300 px-4 py-3 rounded-lg flex justify-between items-center text-gray-700 font-medium shadow-sm"
          >
            {activeTab === "all" ? "All Categories" : activeTab}
            <span className="ml-2">{showMobileDropdown ? "▲" : "▼"}</span>
          </button>

          {showMobileDropdown && (
            <div className="absolute w-full bg-white mt-2 border border-gray-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
            

              {allCategories.map((category) => (
                <div
                  key={category}
                  onClick={() => {
                    setActiveTab(category);
                    setShowMobileDropdown(false);
                  }}
                  className={`px-4 py-3 cursor-pointer hover:bg-pink-50 text-gray-700 ${
                    activeTab === category
                      ? "bg-pink-600 text-white font-semibold"
                      : ""
                  }`}
                >
                  {category === "all" ? "All Categories" : category}
                </div>
              ))}
            
            </div>
          )}
        </div>

        {/* Desktop Tabs */}
        <div className="hidden lg:flex flex-wrap justify-center items-center gap-4 mb-6">
         
         

          {allCategories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveTab(category)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === category
                  ? "bg-pink-600 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {category === "all" ? "All Categories" : category}
            </button>
          ))}
         
        </div>
      </div>
    </div>
  );
};

export default CategoriesFilter;
