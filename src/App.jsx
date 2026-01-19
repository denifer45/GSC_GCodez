// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { CheckCircle, XCircle } from "lucide-react";
import Home from "./pages/home/Home";
import { Toaster } from "react-hot-toast";
import ProtectedRoute from "./components/common/ProtectedRoute";
import "./index.css";
import LoginPage from "./pages/auth/Login";
import SignupPage from "./pages/auth/Signup";
import ScrollToTop from "./components/ScrollToTop";
// import MainLayout from "./layouts/MainLayout"; // public layout (header/footer)
import TrainerLayout from "./layouts/TrainerLayout";
import StudentLayout from "./layouts/StudentLayout";
import MainLayout from "./layouts/MainLayout"; // admin/main layout (optional)
import TermsAndCondition from "./components/quickLinks/TermsAndCondition";
import PrivacyPolicy from "./components/quickLinks/privacyPolicy";
import CancellationAndRefund from "./components/quickLinks/CancellationAndRefund";
import ShippingPolicy from "./components/quickLinks/ShippingPolicy";
import ContactUs from "./components/quickLinks/ContactUs";
import CourseManagement from "./pages/Trainer/CourseManagement";
import StudentsManagement from "./pages/Trainer/StudentsManagement";
import BrowseCourses from "./pages/Student/BrowseCourses";
import MyCourses from "./pages/Student/MyCourses";
import { ROLES } from "./utils/roles";
import TrainerLive from "./pages/live/TrainerLive";
import StudentLive from "./pages/live/StudentLive";
import AdminLayout from "./layouts/AdminLayout";
import AdminCoursesPage from "./pages/Admin/AdminCoursesPage";
import AdminTrainersPage from "./pages/Admin/AdminTrainersPage";
import AdminStudentsPage from "./pages/Admin/AdminStudentsPage";
import CourseList from "./pages/student/CourseList";
import Resources from "./pages/student/Resources";
import AdminResources from "./pages/Admin/AdminResources";
import CourseDetail from "./pages/student/CourseDetail";
import AdminPaymentPage from "./pages/Admin/AdminPaymentPage";
// import Membership from "./pages/student/Membership";
import CourseDetailHome from "./pages/home/courseDetailsHome";
import CourseListHome from "./pages/home/courseListHome";
import Membership from "./pages/Student/MembershipPage";
import AdminContact from "./pages/Admin/AdminContactPage";
import AdminContactPage from "./pages/Admin/AdminContactPage";
import SessionTerminatedModal from "./components/common/SessionTerminatedModal";
import SessionHeartbeat from "./components/common/SessionHeartbeat";
import AdminKYCPage from "./pages/Admin/AdminKYCPage";
import BrowseCourseDetails from "./pages/Student/BrowseCourseDetails";
import AdminMembersPage from "./pages/Admin/AdminMembersPage";



function App() {


  return (
    <Router>
      <SessionHeartbeat />
      <SessionTerminatedModal />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2000,
          style: {
            background: "#363636",
            borderRadius: "4px",
            color: "#fff",
          },
          success: {
            style: { background: "#ED36A3", color: "#fff" },
            icon: <CheckCircle size={20} />,
          },
          error: {
            style: { background: "#ef4444", color: "#fff" },
            icon: <XCircle size={20} />,
          },
          loading: {
            style: { background: "#f59e0b", color: "#fff" },
          },
          custom: {
            style: { background: "#3b82f6", color: "#fff" },
          },
        }}
      />

      <ScrollToTop />

      <Routes>
        {/* Auth routes (no navbar/footer) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signup*" element={<SignupPage />} />

        {/* Public area with navbar & footer */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="terms" element={<TermsAndCondition />} />
          <Route path="PrivacyPolicy" element={<PrivacyPolicy />} />
          <Route
            path="cancellation-refund"
            element={<CancellationAndRefund />}
          />

          <Route path="contactUs" element={<ContactUs />} />
          <Route path="ShippingPolicy" element={<ShippingPolicy />} />
          <Route path="interviewList" element={<CourseListHome />} />
          <Route
            path="interviewDetails/:courseName"
            element={<CourseDetailHome />}
          />
        </Route>

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole={ROLES.ADMIN}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* <Route path="payments" element={<Payments />} /> */}
          <Route path="admin-resources" element={<AdminResources />} />
          <Route path="courses" element={<AdminCoursesPage />} />
          <Route path="trainers" element={<AdminTrainersPage />} />
          <Route path="associates" element={<AdminStudentsPage />} />
          <Route path="payments" element={<AdminPaymentPage />} />
          <Route path="contact" element={<AdminContactPage />} />
          <Route path="members" element={<AdminMembersPage />} />
          <Route path="kyc" element={<AdminKYCPage />} />
        </Route>

        {/* Trainer area (protected, role = trainer) */}
        <Route
          path="/trainer/*"
          element={
            <ProtectedRoute requiredRole={ROLES.TRAINER}>
              <TrainerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="courses" element={<CourseManagement />} />
          <Route path="students" element={<StudentsManagement />} />
        </Route>

        {/* Student area (protected, role = student) */}
        <Route
          path="/student/*"
          element={
            <ProtectedRoute requiredRole={ROLES.STUDENT}>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="browse-courses" element={<BrowseCourses />} />
          <Route path="browse-courses/:id" element={<BrowseCourseDetails />} />
          <Route path="my-courses" element={<MyCourses />} />
          <Route path="courses" element={<CourseList />} />
          <Route path="courses/:courseName" element={<CourseDetail />} />
          <Route path="membership" element={<Membership />} />
          <Route path="resources" element={<Resources />} />
        </Route>

        {/* Admin area (protected, role = admin) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole={ROLES.ADMIN}>
              <MainLayout />
            </ProtectedRoute>
          }
        ></Route>

        <Route path="/room/:courseId" element={<TrainerLive />} />
        <Route path="/join/:courseId" element={<StudentLive />} />
      </Routes>
    </Router>
  );
}

export default App;
