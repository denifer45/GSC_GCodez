import React from "react";

const MembershipFilter = ({
  activeTab,
  setActiveTab,
  allPlans,
  showMobileDropdown,
  setShowMobileDropdown,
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
            {activeTab === "all" ? "All Plans" : activeTab}
            <span className="ml-2">{showMobileDropdown ? "▲" : "▼"}</span>
          </button>

          {showMobileDropdown && (
            <div className="absolute w-full bg-white mt-2 border border-gray-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
              {allPlans.map((plan) => (
                <div
                  key={plan}
                  onClick={() => {
                    setActiveTab(plan);
                    setShowMobileDropdown(false);
                  }}
                  className={`px-4 py-3 cursor-pointer hover:bg-pink-50 ${
                    activeTab === plan
                      ? "bg-pink-600 text-white font-semibold"
                      : "text-gray-700"
                  }`}
                >
                  {plan === "all" ? "All Plans" : plan}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Tabs */}
        <div className="hidden lg:flex flex-wrap justify-center gap-4 mb-6">
          {allPlans.map((plan) => (
            <button
              key={plan}
              onClick={() => setActiveTab(plan)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === plan
                  ? "bg-pink-600 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {plan === "all" ? "All Plans" : plan}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MembershipFilter;
