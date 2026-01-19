// src/layout/StudentLayout.jsx
import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { GraduationCap, BookOpen, HeartHandshake } from "lucide-react";
import { TbDeviceDesktopQuestion } from "react-icons/tb";
import { FaFileVideo } from "react-icons/fa6";
import { LuPanelLeftOpen, LuPanelRightOpen } from "react-icons/lu";
import { MdOutlineCardMembership } from "react-icons/md";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const StudentLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    {
      path: "/student/my-courses",
      label: "My Courses",
      icon: GraduationCap,
    },
    {
      path: "/student/browse-courses",
      label: "Browse Live Courses",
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ================= NAVBAR ================= */}
      <Navbar onMenuClick={() => setIsMobileMenuOpen(true)} />

      <div className="flex flex-1">
        {/* ================= SIDEBAR ================= */}
        <aside
          className={`
            fixed lg:relative
            top-16 lg:top-0
            left-0
            h-[calc(100vh-4rem)] lg:h-auto
            z-30
            bg-white border-r border-gray-200
            flex flex-col
            transition-all duration-300 ease-in-out
            w-64
            ${isCollapsed ? "lg:w-20" : "lg:w-64"}
            ${isMobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
            }
          `}
        >
          {/* Sidebar Header */}
          <div className="flex items-center px-4 py-4 border-b border-gray-200">
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-md hover:bg-gray-100 transition hidden lg:block"
            >
              {isCollapsed ? (
                <LuPanelLeftOpen size={18} />
              ) : (
                <LuPanelRightOpen size={18} />
              )}
            </button>
          </div>

          {/* Menu */}
          <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-3 rounded-lg transition-all
                    ${isActive
                      ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-gray-100"
                    }
                  `}
                >
                  <Icon className="w-5 h-5 min-w-[20px]" />
                  {!isCollapsed && (
                    <span className="whitespace-nowrap text-sm font-medium">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* ================= MOBILE BACKDROP ================= */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* ================= MAIN CONTENT ================= */}
        <main
          className={`
            flex-1 transition-all duration-300
            
          `}
        >
          <div className="px-3 py-2 lg:px-6 lg:py-4">
            <Outlet />
          </div>
        </main>
      </div>

      {/* ================= FOOTER ================= */}
      <Footer />
    </div>
  );
};

export default StudentLayout;