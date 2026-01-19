// src/components/common/Navbar.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation, NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Search,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { TbDeviceDesktopQuestion } from "react-icons/tb";
import { FaFileVideo } from "react-icons/fa6";
import { useAuthStore } from "../../stores/authStore";
import Logo from "../../assets/images/gglogo.png";
import { useLogout } from "../../hooks/mutations/useAuth";

// Add triangle images
import triangleImage1 from "../../assets/images/triangleImage1.png";
import triangleImage2 from "../../assets/images/triangleImage2.png";
import triangleImage3 from "../../assets/images/triangleImage3.png";
import { MdOutlineCardMembership } from "react-icons/md";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navbarRef = useRef(null);

  // Store selectors
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const logout = useLogout();

  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isInitialLoad] = useState(true);

  // Create an array of 10 triangle configurations
  const triangleConfigs = [
    // First row - Larger triangles
    {
      image: triangleImage1,
      size: "w-20 h-20", // Large size
      opacity: 0.8,
      durationX: 30,
      durationY: 6,
      durationRotate: 25,
      top: "5%",
      delay: 0,
    },
    {
      image: triangleImage2,
      size: "w-16 h-16", // Medium size
      opacity: 0.7,
      durationX: 35,
      durationY: 7,
      durationRotate: 30,
      top: "15%",
      delay: 2,
    },
    {
      image: triangleImage3,
      size: "w-14 h-14", // Small size
      opacity: 0.9,
      durationX: 25,
      durationY: 5,
      durationRotate: 20,
      top: "25%",
      delay: 4,
    },
    
    // Second row - Medium triangles
    {
      image: triangleImage1,
      size: "w-12 h-12",
      opacity: 0.6,
      durationX: 40,
      durationY: 8,
      durationRotate: 35,
      top: "35%",
      delay: 1,
    },
    {
      image: triangleImage2,
      size: "w-10 h-10",
      opacity: 0.5,
      durationX: 28,
      durationY: 6,
      durationRotate: 22,
      top: "45%",
      delay: 3,
    },
    {
      image: triangleImage3,
      size: "w-18 h-18",
      opacity: 0.7,
      durationX: 32,
      durationY: 7,
      durationRotate: 28,
      top: "55%",
      delay: 5,
    },
    
    // Third row - Smaller triangles
    {
      image: triangleImage1,
      size: "w-8 h-8",
      opacity: 0.4,
      durationX: 45,
      durationY: 9,
      durationRotate: 40,
      top: "65%",
      delay: 2,
    },
    {
      image: triangleImage2,
      size: "w-6 h-6",
      opacity: 0.3,
      durationX: 20,
      durationY: 4,
      durationRotate: 18,
      top: "75%",
      delay: 6,
    },
    {
      image: triangleImage3,
      size: "w-22 h-22", // Extra large
      opacity: 0.6,
      durationX: 50,
      durationY: 10,
      durationRotate: 45,
      top: "85%",
      delay: 7,
    },
    {
      image: triangleImage1,
      size: "w-9 h-9",
      opacity: 0.5,
      durationX: 38,
      durationY: 8,
      durationRotate: 32,
      top: "10%",
      delay: 8,
    },
  ];

  // Student navigation items
  const studentMenuItems = [
    {
      path: "/student/my-courses",
      label: "My Courses",
      icon: GraduationCap,
    },
    {
      path: "/student/browse-courses",
      label: "Browse Courses",
      icon: BookOpen,
    },
    {
      path: "/student/membership",
      label: "Membership",
      icon: MdOutlineCardMembership,
    },
    {
      path: "/student/courses",
      label: "Interview Questions",
      icon: TbDeviceDesktopQuestion,
    },
    {
      path: "/student/resources",
      label: "Resources",
      icon: FaFileVideo,
    },
  ];

  // Check if user is on their dashboard page
  const isOnDashboardPage = () => {
    const currentPath = location.pathname;

    if (isAdmin()) {
      return currentPath.startsWith("/admin");
    } else if (getUserRole() === "trainer" || getUserRole() === "operator") {
      return currentPath.startsWith("/trainer");
    } else if (getUserRole() === "user" || getUserRole() === "student") {
      return currentPath.startsWith("/student");
    }
    return false;
  };

  // Check if current user is a student
  const isStudent = () => {
    const role = getUserRole();
    return role === "user" || role === "student";
  };

  // Check if we're on the home page
  const isHomePage = () => {
    return location.pathname === "/";
  };

  // Check if we should show navigation buttons (Courses, Membership, etc.)
  const shouldShowNavButtons = () => {
    // Only show these buttons if:
    // 1. User is a student AND
    // 2. We're on home page OR user is not authenticated
    if (isStudent()) {
      return !isAuthenticated() || isHomePage();
    }
    return false;
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns when clicking outside navbar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsSearchOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "k") {
        event.preventDefault();
        setIsSearchOpen(true);
        setTimeout(() => {
          const searchInput = document.querySelector('input[type="text"]');
          if (searchInput) searchInput.focus();
        }, 100);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // User display functions
  const getUserDisplayName = () => user?.name || user?.email || "User";
  const getUserInitial = () => getUserDisplayName().charAt(0).toUpperCase();

  // Get user role (normalized)
  const getUserRole = () => {
    if (!user?.role) return "user";
    const role = Array.isArray(user.role) ? user.role[0] : user.role;
    return String(role).toLowerCase();
  };

  // Get user role display name - FIXED: Show "Associate" for student roles
  const getUserRoleDisplayName = () => {
    const role = getUserRole();

    if (role === "user" || role === "student") {
      return "Associate"; // Changed to "Associate"
    } else if (role === "admin" || role === "administrator") {
      return "Admin";
    } else if (role === "trainer") {
      return "Trainer";
    } else if (role === "operator") {
      return "Operator";
    }

    // Capitalize first letter for other roles
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  // Check if user is admin
  const isAdmin = () => {
    const role = getUserRole();
    return role === "admin" || role === "administrator";
  };

  const handleLogout = () => {
    logout.mutate();
    setIsOpen(false);
    setProfileOpen(false);
  };

  const handleLogin = () => {
    navigate("/login");
    setIsOpen(false);
  };

  const handleSignup = () => {
    navigate("/signup");
    setIsOpen(false);
  };

  // Handle Courses button click
  const handleCoursesClick = () => {
    if (isAuthenticated()) {
      navigate("/student/browse-courses");
    } else {
      navigate("/#coursesSection");
    }
    setIsOpen(false);
  };

  // Handle Interview Questions button click
  const handleInterviewQuestionsClick = () => {
    if (isAuthenticated()) {
      navigate("/student/courses");
    } else {
      navigate("/#courseList");
    }
    setIsOpen(false);
  };

  // Handle Membership button click
  const handleMembershipClick = () => {
    if (isAuthenticated()) {
      navigate("/student/membership");
    } else {
      navigate("/#membershipSections");
    }
    setIsOpen(false);
  };

  // Update the isCoursesActive function to handle hash:
  const isCoursesActive = () => {
    if (isAuthenticated()) {
      return location.pathname === "/student/browse-courses";
    } else {
      return location.pathname === "/" && location.hash === "#coursesSection";
    }
  };

  // Add the isInterviewQuestionsActive function:
  const isInterviewQuestionsActive = () => {
    if (isAuthenticated()) {
      return location.pathname === "/student/courses";
    } else {
      return location.pathname === "/" && location.hash === "#courseList";
    }
  };

  // Update the isMembershipActive function to handle hash:
  const isMembershipActive = () => {
    if (isAuthenticated()) {
      return location.pathname === "/student/membership";
    } else {
      return (
        location.pathname === "/" && location.hash === "#membershipSections"
      );
    }
  };

  // Handle Resources button click
  const handleResourcesClick = () => {
    if (isAuthenticated()) {
      navigate("/student/resources");
    } else {
      if (location.pathname === "/") {
        navigate("#resourcesSection", { replace: false });
      } else {
        navigate("/#resourcesSection");
      }
    }
    setIsOpen(false);
  };

  const isResourcesActive = () => {
    if (isAuthenticated()) {
      return location.pathname === "/student/resources";
    } else {
      return location.pathname === "/" && location.hash === "#resourcesSection";
    }
  };

  // Role-based navigation
  const handleRoleBasedNavigation = () => {
    const role = getUserRole();

    if (isAdmin()) {
      navigate("/admin/trainers");
    } else if (role === "trainer" || role === "operator") {
      navigate("/trainer/courses");
    } else if (role === "user" || role === "student") {
      navigate("/student/my-courses");
    } else {
      navigate("/");
    }

    setIsOpen(false);
    setProfileOpen(false);
    window.scrollTo(0, 0);
  };

  // Get navigation label based on role
  const getNavigationLabel = () => {
    if (isOnDashboardPage()) {
      return null;
    }

    const role = getUserRole();

    if (isAdmin()) {
      return "Admin Dashboard";
    } else if (role === "trainer" || role === "operator") {
      return "My Dashboard";
    } else if (role === "user" || role === "student") {
      return "My Learning";
    } else {
      return "My Profile";
    }
  };

  // Check if we should show the navigation button
  const shouldShowNavigationButton = () => {
    return !isOnDashboardPage() && isAuthenticated();
  };

  const handleSearchFocus = () => {
    setIsSearchOpen(true);
  };

  // Search Content Component
  const SearchContent = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl w-full max-w-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Search Courses</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder="What are you looking for?"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-500"
              autoFocus
            />
            <button className="bg-[#F6339A] text-white px-6 py-3 rounded-lg hover:shadow transition-colors">
              Search
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={navbarRef} className="sticky top-0 z-50 bg-white">
      {/* Animated Triangle Images Background - Now with 10 triangles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {triangleConfigs.map((triangle, index) => (
          <motion.img
            key={index}
            src={triangle.image}
            alt=""
            className={`absolute ${triangle.size} opacity-${Math.round(triangle.opacity * 10)}`}
            style={{ 
              top: triangle.top,
              opacity: triangle.opacity 
            }}
            initial={{ 
              x: "-100%",
              y: 0,
              rotate: 0 
            }}
            animate={{
              x: ["-100%", "100vw"],
              y: [0, 30, 0],
              rotate: [0, 360],
            }}
            transition={{
              x: { 
                duration: triangle.durationX, 
                repeat: Infinity, 
                ease: "linear",
                delay: triangle.delay 
              },
              y: { 
                duration: triangle.durationY, 
                repeat: Infinity, 
                ease: "easeInOut" 
              },
              rotate: { 
                duration: triangle.durationRotate, 
                repeat: Infinity, 
                ease: "linear" 
              },
            }}
          />
        ))}
      </div>

      <nav
        className={`transition-all duration-300 ${scrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200"
          : "bg-white border-b border-gray-200"
          }`}
      >
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Left: Logo + Title - UPDATED WITH SCROLL TO TOP */}
            <Link
              to="/"
              className="flex items-center space-x-3 shrink-0"
              onClick={(e) => {
                setIsOpen(false);
                // Scroll to top when logo is clicked
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              {/* Desktop logo */}
              <motion.img
                src={Logo}
                alt="Logo"
                className="h-16 w-50 hidden md:block"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              />

              {/* Mobile logo */}
              <motion.img
                src={Logo}
                alt="Logo"
                className="h-10 w-40 md:hidden"
              />
            </Link>

            {/* Navigation buttons - Only show when shouldShowNavButtons returns true */}
            {shouldShowNavButtons() && (
              <div className="hidden md:flex items-center space-x-4">
                <button
                  onClick={handleCoursesClick}
                  className={`px-6 py-2 rounded-full cursor-pointer text-sm font-medium transition-all duration-200 ${isCoursesActive()
                    ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/25"
                    : "text-gray-600 hover:text-pink-600 hover:bg-gray-100"
                    }`}
                >
                  Courses
                </button>

                <button
                  onClick={handleMembershipClick}
                  className={`px-6 py-2 rounded-full cursor-pointer text-sm font-medium transition-all duration-200 ${isMembershipActive()
                    ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/25"
                    : "text-gray-600 hover:text-pink-600 hover:bg-gray-100"
                    }`}
                >
                  Membership
                </button>

                <button
                  onClick={handleInterviewQuestionsClick}
                  className={`px-6 py-2 rounded-full text-sm cursor-pointer font-medium transition-all duration-200 ${isInterviewQuestionsActive()
                    ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/25"
                    : "text-gray-600 hover:text-pink-600 hover:bg-gray-100"
                    }`}
                >
                  Interview Questions
                </button>

                <button
                  onClick={handleResourcesClick}
                  className={`px-6 py-2 rounded-full text-sm  cursor-pointer font-medium transition-all duration-200 ${isResourcesActive()
                    ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg"
                    : "text-gray-600 hover:text-pink-600 hover:bg-gray-100"
                    }`}
                >
                  Resources
                </button>
              </div>
            )}

            {/* Right side */}
            <div className="flex items-center gap-4">
              {/* Auth buttons or profile */}
              {!isAuthenticated() ? (
                <div className="hidden md:flex items-center gap-3">
                  <button
                    onClick={handleLogin}
                    className="px-5 py-2.5 text-sm cursor-pointer font-medium border border-pink-200 text-pink-600 hover:bg-pink-50 transition-colors rounded-full"
                  >
                    Login
                  </button>
                  <button
                    onClick={handleSignup}
                    className="px-5 py-2.5 text-sm cursor-pointer font-medium bg-[#F6339A] text-white rounded-full hover:shadow transition-colors"
                  >
                    Sign Up
                  </button>
                </div>
              ) : (
                <motion.div
                  className="hidden md:flex relative group"
                  whileHover={{ y: -1 }}
                >
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center cursor-pointer space-x-2 p-2 rounded-full hover:bg-gray-100 transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                      {getUserInitial()}
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden lg:block">
                      {getUserDisplayName()}
                    </span>
                    <ChevronDown size={14} />
                  </button>

                  {/* Dropdown Menu */}
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold">
                            {getUserInitial()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {getUserDisplayName()}
                            </p>
                            <p className="text-sm text-gray-500">
                              {user?.phoneNumber ||
                                user?.Phonenumber ||
                                "No phone number"}
                            </p>
                            <p className="text-xs text-pink-600 font-medium capitalize">
                              {/* Use getUserRoleDisplayName instead of raw role */}
                              {getUserRoleDisplayName()}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-2 space-y-1">
                        {/* Show only if user is not on their dashboard */}
                        {shouldShowNavigationButton() && (
                          <button
                            onClick={handleRoleBasedNavigation}
                            className="flex items-center cursor-pointer w-full px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-lg transition-colors"
                          >
                            <UserIcon size={16} className="mr-3" />
                            {getNavigationLabel()}
                          </button>
                        )}

                        <div className="border-t border-gray-200 pt-2 mt-2">
                          <button
                            onClick={handleLogout}
                            className="flex items-center cursor-pointer w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <LogOut size={16} className="mr-3" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Mobile menu toggle */}
              <button
                className="md:hidden p-2 rounded hover:bg-gray-100"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle menu"
              >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="md:hidden bg-white border-t border-gray-200 shadow-lg absolute top-16 left-0 right-0"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto">
                {/* Navigation Buttons for Non-Logged-In Users */}
                {!isAuthenticated() && (
                  <div className="mb-4 space-y-2">
                    <button
                      onClick={handleCoursesClick}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isCoursesActive()
                        ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      Courses
                    </button>

                    <button
                      onClick={handleMembershipClick}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isMembershipActive()
                        ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      Membership
                    </button>

                    <button
                      onClick={handleInterviewQuestionsClick}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isInterviewQuestionsActive()
                        ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      Interview Questions
                    </button>

                    <button
                      onClick={handleResourcesClick}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isResourcesActive()
                        ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      Resources
                    </button>
                  </div>
                )}

                {/* Authentication Section */}
                <div className="space-y-4">
                  {!isAuthenticated() ? (
                    <div className="flex flex-col space-y-3">
                      <button
                        onClick={handleLogin}
                        className="w-full text-center cursor-pointer px-4 py-3 text-gray-700 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 rounded-xl font-medium transition-all"
                      >
                        Login
                      </button>
                      <button
                        onClick={handleSignup}
                        className="w-full text-center cursor-pointer px-4 py-3 bg-[#F6339A] text-white rounded-xl font-medium hover:shadow transition-colors"
                      >
                        Sign Up
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* User Info */}
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                          {getUserInitial()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {getUserDisplayName()}
                          </p>
                          <p>{user?.phoneNumber || ""}</p>
                          <p className="text-xs text-pink-600 font-medium capitalize">
                            {/* Use getUserRoleDisplayName instead of raw role */}
                            {getUserRoleDisplayName()}
                          </p>
                        </div>
                      </div>

                      {/* Student Navigation Links (only for students) */}
                      {isStudent() && (
                        <div className="border-t border-gray-200 pt-8">
                          <div className="space-y-1">
                            {studentMenuItems.map((item) => {
                              const Icon = item.icon;
                              const isActive = location.pathname === item.path;
                              return (
                                <NavLink
                                  key={item.path}
                                  to={item.path}
                                  end={item.end}
                                  onClick={() => setIsOpen(false)}
                                  className={`
                                    flex items-center space-x-3 px-4 py-3 rounded-lg
                                    transition-all duration-200 font-medium
                                    ${isActive
                                      ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                                      : "text-gray-700 hover:bg-gray-100"
                                    }
                                  `}
                                >
                                  <Icon className="w-5 h-5" />
                                  <span>{item.label}</span>
                                </NavLink>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Role-based Navigation */}
                      {shouldShowNavigationButton() && !isStudent() && (
                        <button
                          onClick={handleRoleBasedNavigation}
                          className="block w-full text-center px-4 py-3 text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-xl transition-all"
                        >
                          {getNavigationLabel()}
                        </button>
                      )}

                      {/* Logout */}
                      <div className="border-t border-gray-200 pt-4">
                        <button
                          onClick={handleLogout}
                          className="flex items-center justify-center cursor-pointer w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium"
                        >
                          <LogOut size={16} className="mr-2" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Search Modal */}
      <SearchContent
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </div>
  );
};

export default Header;