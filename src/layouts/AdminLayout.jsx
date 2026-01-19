// src/layout/AdminLayout.jsx
import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, Users, LogOut, UserCog, Crown, Menu, X } from "lucide-react";
import { MdDocumentScanner } from "react-icons/md";
import { MdContactMail } from "react-icons/md";
import { RiMoneyRupeeCircleLine } from "react-icons/ri";
import { FaFileVideo } from "react-icons/fa6";
import { useAuthStore } from "../stores/authStore";
import { LuPanelLeftOpen, LuPanelRightOpen } from "react-icons/lu";
import Navbar from "../components/common/Navbar";

const AdminLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const menuItems = [
    {
      path: "/admin/trainers",
      label: "Trainers",
      icon: UserCog,
    },
    {
      path: "/admin/associates",
      label: "Associates",
      icon: Users,
    },
    {
      path: "/admin/courses",
      label: "Courses",
      icon: BookOpen,
    },
    {
      path: "/admin/kyc",
      label: "Membership",
      icon: Crown,
    },
    {
      path: "/admin/payments",
      label: "Payments",
      icon: RiMoneyRupeeCircleLine,
    },
    {
      path: "/admin/admin-resources",
      label: "Resources",
      icon: FaFileVideo,
    },
    {
      path: "/admin/contact",
      label: "Enquiries",
      icon: MdContactMail,
    },
  ];

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar with integrated Mobile Menu Button */}
      <div className="sticky top-0 z-40">
        <div className="relative">
          <Navbar />
          {/* Mobile Menu Button on RIGHT side */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden absolute top-4 right-4 z-50 p-2 rounded-md bg-white border border-gray-200 shadow-sm"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div className="flex flex-1">
        {/* ================= SIDEBAR ================= */}
        <aside
          className={`
            fixed lg:sticky inset-y-0 left-0 z-30
            bg-white border-r border-gray-200 flex flex-col
            transition-all duration-300 ease-in-out
            lg:mt-0 h-screen
            ${isCollapsed ? "w-20" : "w-64"}
            ${
              isMobileMenuOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
            }
          `}
        >
          {/* Sidebar Header with Collapse Button */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
            
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-md hover:bg-gray-100 alighn-end transition"
            >
              {isCollapsed ? (
                <LuPanelLeftOpen size={18} />
              ) : (
                <LuPanelRightOpen size={18} />
              )}
            </button>
          </div>

          {/* Menu Items */}
          <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    flex items-center px-3 py-3 rounded-lg transition-all duration-200
                    ${
                      isActive
                        ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md"
                        : "text-gray-700 hover:bg-gray-100"
                    }
                  `}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="ml-3 whitespace-nowrap overflow-hidden text-ellipsis">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className={`
                flex items-center w-full px-3 py-2 text-sm text-red-600 
                hover:bg-red-50 rounded-lg transition-colors
                ${isCollapsed ? "justify-center" : ""}
              `}
            >
              <LogOut size={16} className={isCollapsed ? "" : "mr-3"} />
              {!isCollapsed && "Log Out"}
            </button>
          </div>
        </aside>

        {/* ================= MOBILE BACKDROP ================= */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 bg-opacity-40 z-20 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* ================= MAIN CONTENT ================= */}
        <main className="flex-1 transition-all duration-300 w-full">
          <div className="p-4 lg:p-6 h-full overflow-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
