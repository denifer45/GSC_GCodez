import React from "react";
import { motion } from "framer-motion";
import { FaUsers, FaBuilding, FaShareAlt } from "react-icons/fa";

const features = [
  {
    title: "Resource Augmentation",
    description:
      "Enable efficient team scaling with project-ready professionals aligned to organizational objectives and delivery requirements.",
    icon: FaUsers,
    accent: "from-pink-500 to-rose-500",
  },
  {
    title: "Internal Project Deployment",
    description:
      "Opportunity for placement within internal initiatives across technology, product, and operations functions, based on performance and suitability.",
    icon: FaBuilding,
    accent: "from-purple-500 to-indigo-500",
  },
  {
    title: "External Referral Network",
    description:
      "Leverage a curated network of trusted industry partners and referrals to access broader career and engagement opportunities.",
    icon: FaShareAlt,
    accent: "from-fuchsia-500 to-pink-500",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.25,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 },
};

export default function PlacementAssistance() {
  return (
    <section className="relative py-16 px-6 bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-20"
        >
          <h1 className="text-4xl text-center font-bold text-pink-600 tracking-tight">
            Placement Assistance & Talent Deployment
          </h1>
        </motion.div>

        {/* Feature Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-16"
        >
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={i} variants={item} className="group relative">
                {/* Soft colored background on hover */}
                <div
                  className={`absolute -inset-3 rounded-2xl bg-gradient-to-br ${f.accent} 
                              opacity-0 group-hover:opacity-10 transition`}
                />

                {/* Icon */}
                <div
                  className={`relative z-10 w-14 h-14 flex items-center justify-center 
                              rounded-xl bg-gradient-to-br ${f.accent} mb-6`}
                >
                  <Icon className="text-white text-xl" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-medium text-gray-900 mb-3 relative z-10">
                  {f.title}
                </h3>

                {/* Description */}
                <p className="text-gray-600 text-semibold leading-relaxed relative z-10">
                  {f.description}
                </p>

                {/* Accent Line */}
                <div
                  className={`mt-6 h-[3px] w-12 bg-gradient-to-r ${f.accent} 
                              group-hover:w-20 transition-all relative z-10`}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
