import React from "react";
import { motion } from "framer-motion";
import {
  FaUserGraduate,
  FaLaptopCode,
  FaBookOpen,
  FaChalkboardTeacher,
  FaProjectDiagram,
  FaCertificate,
  FaCode,
  FaBullseye,
  FaPython,
  FaJsSquare,
  FaReact,
  FaDatabase,
  FaServer,
  FaHtml5,
  FaCss3Alt,
} from "react-icons/fa";

const itemVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12 } }),
};

const bgColors = ["#FBB6CE", "#F687B3", "#D8B4FE", "#FDE68A", "#A7F3D0"];

export default function WhoShouldJoin() {
  const joinItems = [
    {
      icon: <FaUserGraduate />,
      text: "Fresh graduates seeking industry-relevant IT skills",
    },
    {
      icon: <FaLaptopCode />,
      text: "Professionals transitioning into IT roles",
    },
    {
      icon: <FaBookOpen />,
      text: "Candidates preparing for technical and professional interviews",
    },
    {
      icon: <FaChalkboardTeacher />,
      text: "Individuals without prior industry exposure",
    },
    {
      icon: <FaProjectDiagram />,
      text: "Associates seeking hands-on, real-world project experience",
    },
    {
      icon: <FaCertificate />,
      text: "Individuals committed to building a long-term career in the IT industry",
    },
  ];

  const achieveItems = [
    {
      icon: <FaBullseye />,
      text: "A strong foundation in core IT concepts and technologies",
    },
    {
      icon: <FaLaptopCode />,
      text: "Hands-on experience through real-time, project-based engagement",
    },
    {
      icon: <FaChalkboardTeacher />,
      text: "Enhanced professional confidence and effective workplace communication skills",
    },
    {
      icon: <FaProjectDiagram />,
      text: "Clear understanding of enterprise IT workflows and organizational work culture",
    },
    {
      icon: <FaCertificate />,
      text: "Internship or experience certification, subject to program completion",
    },
    {
      icon: <FaCode />,
      text: "Improved preparedness and competitiveness for job placement opportunities",
    },
  ];

  const bgIcons = [
    <FaBookOpen />, <FaLaptopCode />, <FaChalkboardTeacher />, <FaProjectDiagram />,
    <FaPython />, <FaJsSquare />, <FaReact />, <FaDatabase />, <FaServer />, <FaHtml5 />, <FaCss3Alt />
  ];

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-pink-100 via-pink-50 to-pink-100 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background icons covering full width */}
      {bgIcons.map((icon, idx) => (
        <motion.div
          key={idx}
          className="absolute pointer-events-none"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            color: bgColors[Math.floor(Math.random() * bgColors.length)],
            fontSize: `${16 + Math.random() * 24}px`,
            opacity: 0.6,
            zIndex: 0,
          }}
          animate={{ y: [0, -10 + Math.random() * 20, 0], rotate: [0, 15, 0] }}
          transition={{ repeat: Infinity, duration: 5 + Math.random() * 5 }}
        >
          {icon}
        </motion.div>
      ))}

      {/* Cards row full width */}
      <div className="flex flex-col md:flex-row gap-6 w-full max-w-[100%] justify-center z-10">
        {/* Who Should Join Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="flex-1 min-w-[250px] max-w-full bg-white/90 p-6 rounded-2xl shadow-lg border border-pink-100"
        >
          <h2 className="text-pink-600 text-2xl font-bold text-center mb-5">
            Who Should Enroll?
          </h2>
          <div className="space-y-3">
            {joinItems.map((item, index) => (
              <motion.div
                key={index}
                custom={index}
                variants={itemVariant}
                initial="hidden"
                animate="visible"
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-4 bg-white p-3 rounded-lg cursor-pointer shadow-sm"
              >
                <motion.div
                  initial={{ rotate: 0 }}
                  whileHover={{ rotate: 15 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-pink-500 text-2xl"
                >
                  {item.icon}
                </motion.div>
                <p className="text-black-700 text-md font-medium">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* What You Will Achieve Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="flex-1 min-w-[250px] max-w-full bg-white/90 p-6 rounded-2xl shadow-lg border border-pink-100"
        >
          <h2 className="text-pink-600 text-2xl font-bold text-center mb-5">
            What You Will Achieve
          </h2>
          <div className="space-y-3">
            {achieveItems.map((item, index) => (
              <motion.div
                key={index}
                custom={index}
                variants={itemVariant}
                initial="hidden"
                animate="visible"
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-4 bg-white p-3 rounded-lg cursor-pointer shadow-sm"
              >
                <motion.div
                  initial={{ rotate: 0 }}
                  whileHover={{ rotate: 15 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-pink-500 text-2xl"
                >
                  {item.icon}
                </motion.div>
                <p className="text-black-700 text-md font-medium">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}