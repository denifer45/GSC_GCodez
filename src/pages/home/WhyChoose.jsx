import React from "react";
import { motion } from "framer-motion";
import {
  FaBookOpen,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaCertificate,
  FaLaptopCode,
  FaServer,
  FaDatabase,
  FaCode,
  FaExclamationTriangle, // NEW WARNING ICON
  FaMedal, // NEW ICON FOR CERTIFICATE
  FaUserTie, // NEW ICON FOR MENTORSHIP
} from "react-icons/fa";

// Floating animation for shapes
const floatAnimation = {
  initial: { opacity: 0, y: 20, scale: 0.8 },
  animate: {
    opacity: 1,
    y: -20,
    scale: 1,
    transition: {
      duration: 5,
      repeat: Infinity,
      repeatType: "reverse",
      ease: "easeInOut",
    },
  },
};

const WhyChoose = () => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-pink-50 to-purple-100 py-12 px-4 md:px-8 lg:px-16 w-full min-h-screen">
      {/* Floating Background Icons */}
      {[...Array(35)].map((_, i) => {
        const icons = [
          <FaLaptopCode />,
          <FaServer />,
          <FaDatabase />,
          <FaBookOpen />,
          <FaGraduationCap />,
          <FaChalkboardTeacher />,
          <FaCode />,
        ];
        const randomIcon = icons[Math.floor(Math.random() * icons.length)];

        return (
          <motion.span
            key={i}
            variants={floatAnimation}
            initial="initial"
            animate="animate"
            className="absolute opacity-40"
            style={{
              color: Math.random() > 0.5 ? "#FF6AD5" : "#9D7BFF",
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              fontSize: `${12 + Math.random() * 30}px`,
            }}
          >
            {randomIcon}
          </motion.span>
        );
      })}

      {/* Heading */}
      <section className="text-center mb-10 md:mb-14 relative z-10">
        <h1 className="text-2xl md:text-4xl font-extrabold bg-gradient-to-r from-pink-600 to-pink-600 bg-clip-text text-transparent drop-shadow-lg flex items-center justify-center gap-3">
          <span className="hidden md:flex p-2 md:p-3 bg-white rounded-full shadow-lg animate-pulse">
            <FaGraduationCap className="text-pink-600" size={30} />
          </span>
          Why Choose Gcodez ?
        </h1>

        <p
          className="text-gray-700 font-bold text-sm md:text-lg mt-3 max-w-3xl mx-auto 
   bg-white/70 backdrop-blur-sm px-4 py-3 rounded-xl shadow 
   border border-purple-200 flex items-center justify-center gap-2"
        >
          Upgrade your skillset with real experience & expert mentorship.
        </p>
      </section>

      {/* Cards Section */}
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 relative z-10 w-full max-w-7xl mx-auto">
        {/* Card 1 */}
        <li className="bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-pink-200">
          <div className="flex items-center gap-3 md:gap-4 mb-2">
            <span className="p-2 md:p-3 bg-pink-600 text-white rounded-full shadow-md hover:scale-105 transition">
              <FaBookOpen size={26} />
            </span>
            <h3 className="text-lg md:text-xl font-semibold text-pink-700">
              Real-World Projects & Professional Work Environment
            </h3>
          </div>
          <p className="text-gray-700 text-sm md:text-base leading-relaxed">
            Gain hands-on experience by working on live projects within a
            structured IT office environment, guided by industry experts.
          </p>
        </li>

        {/* Card 2 */}
        <li className="bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-purple-200">
          <div className="flex items-center gap-3 md:gap-4 mb-2">
            <span className="p-2 md:p-3 bg-purple-600 text-white rounded-full shadow-md hover:scale-105 transition">
              <FaLaptopCode size={26} />
            </span>
            <h3 className="text-lg md:text-xl font-semibold text-purple-700">
              Performance-Based Resource Augmentation
            </h3>
          </div>
          <p className="text-gray-700 text-sm md:text-base leading-relaxed">
            High-performing learners may be evaluated and considered for
            participation in client-facing projects.
          </p>
        </li>

        {/* Card 3 */}
        <li className="bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-green-200">
          <div className="flex items-center gap-3 md:gap-4 mb-2">
            <span className="p-2 md:p-3 bg-green-500 text-white rounded-full shadow-md hover:scale-105 transition">
              <FaChalkboardTeacher size={26} />
            </span>
            <h3 className="text-lg md:text-xl font-semibold text-green-700">
              End-to-End IT Exposure
            </h3>
          </div>
          <p className="text-gray-700 text-sm md:text-base leading-relaxed">
            Develop comprehensive skills covering coding, professional
            communication, teamwork, and technical documentation through
            real-world workflows.
          </p>
        </li>

        {/* ⭐ Card 4 – Mentorship */}
        <li className="bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-indigo-300">
          <div className="flex items-center gap-3 md:gap-4 mb-2">
            <span className="p-2 md:p-3 bg-indigo-600 text-white rounded-full shadow-md hover:scale-105 transition">
              <FaUserTie size={26} />
            </span>
            <h3 className="text-lg md:text-xl font-semibold text-indigo-700">
              Mentorship from Senior IT Professionals
            </h3>
          </div>
          <p className="text-gray-700 text-sm md:text-base leading-relaxed">
            Receive direct guidance from experienced software architects,
            project leads, and seasoned IT professionals.
          </p>
        </li>

        {/* ⭐ Card 5 – Certificate of Completion */}
        <li className="bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-yellow-300">
          <div className="flex items-center gap-3 md:gap-4 mb-2">
            <span className="p-2 md:p-3 bg-yellow-500 text-white rounded-full shadow-md hover:scale-105 transition">
              <FaMedal size={26} />
            </span>
            <h3 className="text-lg md:text-xl font-semibold text-yellow-700">
              Certificate of Completion
            </h3>
          </div>
          <p className="text-gray-700 text-sm md:text-base leading-relaxed">
            Earn a recognized certificate upon the successful completion of your
            training program with Gcodez IT.
          </p>
        </li>

        {/* ✅ Card 6 (WARNING – RED) */}
        <li className="bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-red-300">
          <div className="flex items-center gap-3 md:gap-4 mb-2">
            <span className="p-2 md:p-3 bg-red-600 text-white rounded-full shadow-md">
              <FaExclamationTriangle size={26} />
            </span>

            <h3 className="text-lg md:text-xl font-bold text-red-700 bg-red-100 px-3 py-1 rounded-lg border-l-4 border-red-600">
              No Job Guarantees — Focused on Real Skill Development
            </h3>
          </div>

          <p className="text-gray-700 text-sm md:text-base leading-relaxed">
            We do not promise job placements. Instead, we focus on building
            strong technical skills, professional confidence, and a practical
            portfolio that supports genuine career opportunities.
          </p>
        </li>
      </ul>
    </div>
  );
};

export default WhyChoose;
