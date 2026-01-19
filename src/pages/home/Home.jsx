// src/pages/HomePage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuthStore } from "../../stores/authStore";
import { useGetAllCourses } from "../../hooks/mutations/useCourse";
import Hero from "./Hero";
import CategoriesFilter from "./Course/CategoriesFilter";
import CoursesSection from "./Course/CoursesSection";
import CourseListHome from "./courseListHome";
import WhyChoose from "./WhyChoose";
import WhoJoin from "./WhoJoin";
import ContactUs from "./ContactUs";
import About from "./About";
import ProjectLearning from "./ProjectLearning";
import Courses from "./Courses";
// import PlacementAssistance from "./PlacementAssistance";

/* ✅ NEW MEMBERSHIP IMPORTS */
import MembershipFilter from "./memberShip/MembershipFilter";
import MembershipSection from "./memberShip/MembershipSection";
import Resources from "./Resources/resources";
import PlacementAssistance from "./PlacementAssistance";
import MembershipCard from "./memberShip/MembershipCard";
import MembershipDetails from "./memberShip/MembershipDetails";
import PremiumMembershipButton from "../../components/PremiumMembershipButton";
import Partners from "./Partners";

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  /* ================= REFS FOR SECTIONS ================= */
  const coursesSectionRef = useRef(null);
  const membershipSectionRef = useRef(null);
  const courseListRef = useRef(null);
  // add ref at top
  const resourcesSectionRef = useRef(null);

  /* ================= EXISTING COURSE STATE ================= */
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showMobileDropdown, setShowMobileDropdown] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [userEnrollments, setUserEnrollments] = useState([]);

  /* ================= NEW MEMBERSHIP STATE ================= */
  const [activeMembershipTab, setActiveMembershipTab] = useState("all");
  const [showMembershipDropdown, setShowMembershipDropdown] = useState(false);
  const [activeMembershipIds, setActiveMembershipIds] = useState([]);
  const [recentlyActivatedMemberships, setRecentlyActivatedMemberships] =
    useState([]);

  const { data = {}, isLoading, isError,refetch } = useGetAllCourses();
  const apiCourses = data?.data || [];

  const { isAuthenticated, hasRole, user } = useAuthStore();

  /* ================= MEMBERSHIP DATA (TEMP) ================= */
  const memberships = [
    {
      _id: "premium",
      title: "Work Integrated Membership Program",
      description: "Courses + Mentorship + Live Sessions",
      price: "97,950",
      isPaid: true,
      plan: "Premium",
      thumbnail: "https://via.placeholder.com/400x200",
    },
  ];

  /* ================= HANDLE HASH SCROLLING ================= */
  useEffect(() => {
    // Handle hash scrolling when component mounts or location changes
    const handleHashScroll = () => {
      if (location.hash) {
        // Small delay to ensure DOM is ready
        setTimeout(() => {
          switch (location.hash) {
            case "#coursesSection":
              if (coursesSectionRef.current) {
                coursesSectionRef.current.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
              break;

            case "#membershipSections":
              if (membershipSectionRef.current) {
                membershipSectionRef.current.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
              break;

            case "#courseList":
              if (courseListRef.current) {
                courseListRef.current.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
              break;

            case "#resourcesSection":
              if (resourcesSectionRef.current) {
                resourcesSectionRef.current.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
              break;

            default:
              break;
          }

          // Clean URL after scrolling (optional)
          if (location.hash) {
            navigate(location.pathname, { replace: true });
          }
        }, 100);
      }
    };

    handleHashScroll();
  }, [location.hash, location.pathname, navigate]);

  // Existing effect for interview scrolling
  useEffect(() => {
    if (location.state?.fromInterview) {
      setTimeout(() => {
        courseListRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    }
  }, [location]);

  /* ================= MEMBERSHIP HELPERS ================= */
  const isMembershipActive = (id) => activeMembershipIds.includes(id);

  const isRecentlyActivated = (id) => recentlyActivatedMemberships.includes(id);

  const handleActivateMembership = (id) => {
    if (!activeMembershipIds.includes(id)) {
      setActiveMembershipIds((prev) => [...prev, id]);
      setRecentlyActivatedMemberships((prev) => [...prev, id]);

      setTimeout(() => {
        setRecentlyActivatedMemberships((prev) =>
          prev.filter((mid) => mid !== id)
        );
      }, 3000);
    }
  };

  /* ================= FETCH USER ENROLLMENTS ================= */
  useEffect(() => {
    const fetchUserEnrollments = async () => {
      if (isAuthenticated() && hasRole("Student") && user?._id) {
        try {
          const API_URL =
            process.env.REACT_APP_API_URL || "http://localhost:5000/api";
          const token = localStorage.getItem("token");

          if (token) {
            const response = await fetch(
              `${API_URL}/students/${user._id}/enrollments`,
              {
                method: "GET",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (response.ok) {
              const data = await response.json();

              const enrolledIds = [];

              if (data.data && Array.isArray(data.data)) {
                data.data.forEach((enrollment) => {
                  enrolledIds.push(
                    enrollment.courseId ||
                    enrollment.course?._id ||
                    enrollment.course ||
                    enrollment._id
                  );
                });
              }

              setEnrolledCourseIds(enrolledIds);
              setUserEnrollments(data.data || []);
            }
          }
        } catch (error) {
          console.error("Error fetching enrollments:", error);
        }
      }
    };

    fetchUserEnrollments();
  }, [isAuthenticated, hasRole, user]);

  const isStudentEnrolled = (courseId) => {
    if (!isAuthenticated() || !hasRole("Student") || !courseId) return false;
    return enrolledCourseIds.some((id) => String(id) === String(courseId));
  };

  // ⭐ NEW: Handle Start Learning button click with role-based navigation
  const handleStartLearning = () => {
    if (!isAuthenticated()) {
      // Not logged in - redirect to login
      navigate("/login");
      return;
    }

    // Check user role and navigate accordingly
    if (hasRole("Student")) {
      navigate("/student/browse-courses");
    } else if (hasRole("Trainer")) {
      navigate("/trainer/courses");
    } else if (hasRole("Admin")) {
      navigate("/admin/courses");
    } else {
      // Fallback for authenticated users without specific role
      navigate("/dashboard");
    }
  };

  // ⭐ NEW: Handle All button click for CategoriesFilter
  const handleAllButtonClick = () => {
    // if (!isAuthenticated()) {
    //   navigate("/login");
    //   return;
    // }

    if (hasRole("Student")) {
      navigate("/student/browse-courses");
    } else if (hasRole("Trainer")) {
      navigate("/trainer/courses");
    } else if (hasRole("Admin")) {
      navigate("/admin/courses");
    } else {
      navigate("/dashboard");
    }
  };

  const handleGoToMembership = () => {
    navigate("/student/membership");
  };

  const allMembershipPlans = [
    "all",
    ...new Set(memberships.map((m) => m.plan)),
  ];

  const filteredMemberships = memberships.filter((m) =>
    activeMembershipTab === "all" ? true : m.plan === activeMembershipTab
  );

  /* ================= COURSE FILTER ================= */
  const allCategories = ["all"];
  const categorySet = new Set();
  apiCourses.forEach((c) => c.category && categorySet.add(c.category));
  allCategories.push(...categorySet);

  const filteredCourses = apiCourses.filter((course) => {
    const matchesTab = activeTab === "all" || course.category === activeTab;
    const matchesSearch =
      course.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 to-purple-50">

      <Hero />
      {/* ================= COURSES SECTION ================= */}
      <div ref={coursesSectionRef} id="coursesSection">
        <CategoriesFilter
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          allCategories={allCategories}
          showMobileDropdown={showMobileDropdown}
          setShowMobileDropdown={setShowMobileDropdown}
          handleAllButtonClick={handleAllButtonClick}
        />

        <div className="max-w-7xl mx-auto px-4 py-8">
          <CoursesSection
            filteredCourses={filteredCourses}
            isAuthenticated={isAuthenticated()}
            hasRole={hasRole}
            isStudentEnrolled={isStudentEnrolled}
            isRecentlyEnrolled={() => false}
            handleEnroll={() => { }}
            handleGoToCourse={() => { }}
             /* ✅ NEW ERROR HANDLING */
            isError={isError}
            onRetry={refetch}

          />
        </div>
      </div>

      {/* ================= MEMBERSHIP SECTION ================= */}
      <div ref={membershipSectionRef} id="membershipSections">
        {/* <MembershipFilter
          activeTab={activeMembershipTab}
          setActiveTab={setActiveMembershipTab}
          allPlans={allMembershipPlans}
          showMobileDropdown={showMembershipDropdown}
          setShowMobileDropdown={setShowMembershipDropdown}
        /> */}

        <div className="max-w-7xl mx-auto px-4 py-6 pt-16">
          <motion.h2
            className="text-3xl font-bold text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Membership Plans
          </motion.h2>

          {/* <MembershipSection
            filteredMemberships={filteredMemberships}
            isAuthenticated={isAuthenticated()}
            hasRole={hasRole}
            isMembershipActive={isMembershipActive}
            isRecentlyActivated={isRecentlyActivated}
            handleActivate={handleActivateMembership}
            handleGoToMembership={handleGoToMembership}
          /> */}

          <MembershipDetails />
        </div>
      </div>


      <Courses />


      {/* Course List Section */}
      <div ref={courseListRef} id="courseList">
        <CourseListHome />
      </div>

      {/* ================= RESOURCES SECTION ================= */}
      <div ref={resourcesSectionRef} id="resourcesSection">
        <Resources />
      </div>

      <WhyChoose />
      <WhoJoin />

      <About />
      <ProjectLearning />
      <PlacementAssistance />

      {/* CTA */}
      {/* <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Learning?
          </h2>

          <button
            onClick={handleStartLearning}
            className="px-8 py-4 bg-white text-pink-600 rounded-lg font-semibold hover:bg-pink-100 mt-4 transition-colors duration-300"
          >
            {isAuthenticated() ? "Start Learning" : "Get Started"}
          </button>
        </div>
      </div> */}

      <ContactUs />
      <Partners />
    </div>
  );
};

export default HomePage;
