import React from "react";
import { motion } from "framer-motion";
import { FaGem, FaUsers, FaLightbulb } from "react-icons/fa";

/* ---------- BUBBLE DATA ---------- */
const bubbles = Array.from({ length: 18 }).map(() => ({
  size: Math.random() * 40 + 20,
  top: Math.random() * 100,
  left: Math.random() * 100,
  duration: Math.random() * 10 + 12,
  delay: Math.random() * 6,
}));

/* ---------- SHARD PATHS ---------- */
const shardPaths = [
  "M5 20 L25 10 L40 35",
  "M60 5 L80 25 L95 15",
  "M10 70 L30 90 L50 75",
  "M65 60 L85 85 L95 70",
];

const About = () => {
  return (
    <section className="relative py-16 px-6 md:px-24 bg-gray-50 overflow-hidden">
      {/* 🫧 BUBBLE BACKGROUND */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {bubbles.map((bubble, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-gradient-to-br 
                       from-pink-400/60 via-purple-400/40 "
            style={{
              width: bubble.size,
              height: bubble.size,
              top: `${bubble.top}%`,
              left: `${bubble.left}%`,
            }}
            animate={{
              y: [-40, 40, -40],
              x: [-20, 20, -20],
              opacity: [0.2, 0.45, 0.2],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: bubble.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: bubble.delay,
            }}
          />
        ))}
      </div>

      {/* 💠 CRYSTAL SHARD LINES */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="gemGrad" gradientTransform="rotate(35)">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        {shardPaths.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke="url(#gemGrad)"
            strokeWidth="0.35"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.12 }}
            transition={{
              duration: 4,
              delay: i * 0.6,
              ease: "easeInOut",
            }}
          />
        ))}
      </svg>

      {/* 🔮 MAIN CONTENT */}
      <div className="relative z-10 max-w-8xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* LEFT CONTENT */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block mb-4 px-4 py-1 text-sm font-semibold text-pink-600 bg-pink-100 rounded-full">
            Who We Are
          </span>

          <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
            About <span className="text-pink-600">Gcodez</span>
          </h2>

          <p className="text-lg text-gray-600 mb-6 font-semibold">
            <strong>Gcodez</strong>is a technology-focused organization
            providing professional software development services, resource
            augmentation solutions, and structured work-integrated learning
            programs.
          </p>

          <p className="text-gray-600 mb-6 font-semibold">
            Founded and led{" "}
            <strong>Sridevi Velumayil, CEO & Founder and Director,</strong>
            Gcodez operates with a clear mission to bridge the gap between
            academic knowledge and enterprise-level technology execution.
          </p>

          <p className="text-gray-700 font-medium">
            Our approach is centered on competency building, operational
            discipline, and real-world project exposure. We enable individuals
            and organizations to achieve sustainable growth through structured
            processes, practical experience, and outcome-driven delivery—without
            compromising on quality or integrity.
          </p>
        </motion.div>

        {/* RIGHT CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            {
              icon: <FaUsers />,
              title: "Industry Expertise",
              color: "text-pink-600",
              text: "Professional software development and resource augmentation services grounded in real-world industry experience.",
            },
            {
              icon: <FaLightbulb />,
              title: "Practical, Outcome-Driven Training",
              color: "text-purple-600",
              text: "Hands-on, structured programs designed to prepare professionals for enterprise-grade IT projects and delivery environments.",
            },
            {
              icon: <FaGem />,
              title: "Transparent and Sustainable Growth",
              color: "text-indigo-600",
              text: "Clear guidance, ethical business practices, and career development driven by capability, accountability, and measurable outcomes.",
              span: "sm:col-span-2",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8, scale: 1.03 }}
              transition={{ type: "spring", stiffness: 200 }}
              className={`bg-white p-6 rounded-2xl shadow-md border border-gray-100 ${
                item.span || ""
              }`}
            >
              <div className={`${item.color} text-3xl mb-4`}>{item.icon}</div>
              <h4 className={`text-xl font-bold mb-2 ${item.color}`}>
                {item.title}
              </h4>
              <p className="text-gray-600 font-semibold text-sm">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
