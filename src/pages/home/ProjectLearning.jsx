import React from "react";
import { motion } from "framer-motion";
import {
  FaProjectDiagram,
  FaUserTie,
  FaSyncAlt,
  FaClipboardCheck,
  FaRocket,
  FaCode,
  FaServer,
  FaLaptopCode,
} from "react-icons/fa";

const bgIcons = [
  { Icon: FaProjectDiagram },
  { Icon: FaUserTie },
  { Icon: FaSyncAlt },
  { Icon: FaClipboardCheck },
  { Icon: FaRocket },
];

const float = {
  animate: {
    y: [0, -20, 0],
    opacity: [0.15, 0.25, 0.15],
    transition: {
      duration: 7,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export default function ProjectLearning() {
  return (
    <section className="relative py-16 px-6 bg-gradient-to-br from-pink-50 to-purple-50 overflow-hidden">
      {/* Floating Background Icons */}
      {bgIcons.map((item, index) => (
        <motion.div
          key={index}
          variants={float}
          animate="animate"
          className="absolute text-pink-300"
          style={{
            fontSize: "80px",
            top: `${12 + index * 14}%`,
            left: `${10 + (index % 3) * 30}%`,
            zIndex: 0,
          }}
        >
          <item.Icon />
        </motion.div>
      ))}

      {/* Floating IT Icons */}
      {[FaCode, FaServer, FaLaptopCode].map((Icon, i) => (
        <motion.div
          key={i}
          animate={{ y: [-25, 25], opacity: [0.15, 0.3, 0.15] }}
          transition={{
            duration: 8 + i * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute text-purple-300"
          style={{
            fontSize: "70px",
            top: `${20 + i * 25}%`,
            left: `${20 + i * 18}%`,
            zIndex: 0,
          }}
        >
          <Icon />
        </motion.div>
      ))}

      {/* Heading */}
      <h1 className="text-4xl font-extrabold text-pink-600 text-center mb-4 relative z-10">
        Real-Time Project-Based Learning
      </h1>
      <p className="text-sm font-semibold text-gray-800 text-center mb-10 relative z-10">
        Engage in live client projects with a focus on practical,
        production-ready deliverables.
      </p>

      {/* Cards */}
      <div className="grid md:grid-cols-3 gap-8 relative z-10">
        {/* Card 1 */}
        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.3 }}
          className="bg-white shadow-xl rounded-2xl p-6 h-auto md:h-[230px] flex flex-col items-center text-center hover:shadow-2xl"
        >
          <FaProjectDiagram className="text-pink-600 text-4xl mb-4" />
          <h2 className="text-xl font-bold text-purple-700 mb-3">
            Client-Centric Project Execution
          </h2>
          <p className="text-gray-700 font-medium text-sm leading-relaxed">
            Work on actual client assignments involving real business
            requirements and measurable outcomes, with direct client interaction
            where applicable.
          </p>
        </motion.div>

        {/* Card 2 */}
        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.3 }}
          className="bg-white shadow-xl rounded-2xl p-6 min-h-[260px] flex flex-col items-center text-center hover:shadow-2xl"
        >
          <FaUserTie className="text-pink-600 text-4xl mb-4" />
          <h2 className="text-xl font-bold text-purple-700 mb-3">
            Expert-Led Technical Guidance
          </h2>
          <p className="text-gray-700 font-medium text-sm leading-relaxed">
            Receive direction and mentorship from senior software architects
            and experienced industry professionals.
          </p>
        </motion.div>

        {/* Card 3 */}
        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.3 }}
          className="bg-white shadow-xl rounded-2xl p-6 min-h-[260px] flex flex-col items-center text-center hover:shadow-2xl"
        >
          <FaSyncAlt className="text-pink-600 text-4xl mb-4" />
          <h2 className="text-xl font-bold text-purple-700 mb-3">
            Agile-Driven Work Practices
          </h2>
          <p className="text-gray-700 font-medium text-sm leading-relaxed">
            Operate within Agile-based workflows, including daily stand-ups,
            sprint planning, reviews, and continuous improvement cycles.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
