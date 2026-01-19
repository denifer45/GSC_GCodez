import React from "react";
import { FaGem, FaUsers, FaLightbulb } from "react-icons/fa";

const AboutUs = () => {
  return (
    <section className="py-12 px-6 md:px-20 bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 text-white rounded-lg shadow-lg">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
          <FaGem className="text-yellow-300" /> About Us
        </h2>
        <h3 className="text-2xl font-semibold mb-6 flex items-center justify-center gap-2">
          Gemvarna™ (Gemstone Communications)
        </h3>
        <p className="text-lg mb-4 flex items-center justify-center gap-2">
          <FaUsers className="text-yellow-200" />
          A technology company providing software development, resource augmentation, and training programs.
        </p>
        <p className="text-lg mb-4 flex items-center justify-center gap-2">
          <FaLightbulb className="text-yellow-200" />
          Founded and led by <strong>V. Sridevi (CEO)</strong> with technical leadership from senior IT architects.
        </p>
        <p className="text-lg flex items-center justify-center gap-2">
          <FaGem className="text-yellow-200" />
          We believe in transparent guidance, real project exposure, and career growth built on skills — not shortcuts.
        </p>
      </div>
    </section>
  );
};

export default AboutUs;
