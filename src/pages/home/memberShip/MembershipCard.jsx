import React, { useMemo } from "react";
import { CheckCircle, PlayCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../stores/authStore";
import MembershipImage from "../../../assets/images/Membership.webp";

const MembershipCard = () => {
  const navigate = useNavigate();

  // Get auth state
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const hasRole = useAuthStore((state) => state.hasRole);

  const isAuthenticated = !!token;

  // Check if user is a student (like in your navbar)
  const isStudent = useMemo(() => {
    if (!user?.role) return false;
    const role = Array.isArray(user.role) ? user.role[0] : user.role;
    const roleStr = String(role).toLowerCase();
    return roleStr === "user" || roleStr === "student";
  }, [user]);

  // Check if membership is active
  const isMembershipActive = useMemo(() => {
    if (!user?.membership) return false;
    return (
      user.membership.status === "active" ||
      user.membership.isActive === true ||
      user.activeMembership === true ||
      false
    );
  }, [user]);

  // Static membership data
  const membership = {
    title: "Premium Membership",
    description:
      "Get access to all courses, live sessions, and exclusive resources with our premium membership. Includes mentorship, certificates, and lifetime updates.",
    duration: "Lifetime",
    price: "97,950",
    originalPrice: "1,20,000",
    coursesCount: 25,
    rating: 4.9,
  };

  // Handle click EXACTLY like your navbar buttons
  const handleCardClick = () => {
    if (isAuthenticated && isStudent) {
      // User is logged in AND is a student → go to membership page
      navigate("/student/membership");
    } else {
      // User NOT logged in OR not a student → go to login
      navigate("/login", {
        state: {
          from: "/student/membership",
          message: "Please login to access membership benefits",
        },
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick();
    }
  };

  // Determine button text
  const getButtonText = () => {
    if (isAuthenticated && isStudent && isMembershipActive) {
      return "View Benefits";
    } else if (isAuthenticated && isStudent) {
      return "Subscribe Now";
    } else {
      return "Get Started";
    }
  };

  return (
    <div
      className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer w-full max-w-md mx-auto transform hover:-translate-y-2"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`${membership.title} - ${getButtonText()}`}
    >
      {/* Active Badge (only for logged in students with active membership) */}
      {isAuthenticated && isStudent && isMembershipActive && (
        <div className="absolute top-4 left-4 z-10 animate-pulse">
          <span className="px-3 py-1 bg-green-500 rounded-full text-sm font-medium text-white flex items-center gap-1">
            <CheckCircle className="w-4 h-4" />
            Active
          </span>
        </div>
      )}

      {/* Popular Badge */}
      <div className="absolute top-4 right-4 z-10">
        <span className="px-3 py-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full text-sm font-bold shadow-lg">
          MOST POPULAR
        </span>
      </div>

      {/* Thumbnail */}
      <div className="h-64 w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 opacity-90"></div>
        <img
          src={MembershipImage}
          alt="Premium Membership"
          className="w-full h-full object-cover mix-blend-overlay"
          loading="lazy"
        />

        {/* Overlay Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h4 className="text-2xl font-bold mb-2">Work Integrated Program</h4>
            <p className="text-lg backdrop-blur-xl opacity-90">Courses + Projects + Placement</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {/* Header */}
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {membership.title}
          </h3>
          <p className="text-gray-600">
            Complete learning ecosystem for career growth
          </p>
        </div>

        {/* Price Section */}
        <div className="mb-6 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-bold text-gray-900">
                ₹{membership.price}
              </span>
              <span className="ml-3 text-xl text-gray-500 line-through">
                ₹{membership.originalPrice}
              </span>
            </div>
            <span className="text-sm font-medium px-3 py-1 bg-pink-100 text-pink-600 rounded-full">
              {membership.duration}
            </span>
          </div>
          <p className="text-green-600 font-medium mt-2 text-sm">
            Save ₹22,050 (18% discount)!
          </p>
        </div>

        

        {/* Action Button */}
        <div className="mt-6">
          <button className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 group">
            {getButtonText()}
            {isAuthenticated && isStudent && isMembershipActive ? (
              <PlayCircle className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            ) : (
              <svg
                className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            )}
          </button>

          {/* Login hint for non-logged in users */}
          {!isAuthenticated && (
            <p className="text-center text-gray-500 text-sm mt-3">
              Click to login and access membership
            </p>
          )}
        </div>

    
      </div>
    </div>
  );
};

export default MembershipCard;
