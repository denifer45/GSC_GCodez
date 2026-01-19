import React, { useState } from "react";
import { X, CheckCircle, Crown, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

const PremiumMembershipButton = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const features = [
    "Lifetime access to all courses",
    "Most paid courses included",
    "Real office & project experience",
    "Senior developer mentorship",
    "Career guidance & interview prep",
    "Skill certificates",
    "Live project support",
  ];

  const handleJoin = () => {
    setOpen(false);
    if (isAuthenticated()) {
      navigate("/student/membership");
    } else {
      navigate("/login");
    }
  };

  const handleSeeMore = () => {
    setOpen(false);
    // Navigate to membership page directly without login
    navigate("/#membershipSections");
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 
             bg-pink-600 hover:bg-pink-700 text-white 
             px-4 py-3 rounded-full shadow-lg overflow-hidden"
        initial="rest"
        whileHover="hover"
        animate="rest"
      >
        {/* Icon */}
        <Crown className="w-5 h-5 flex-shrink-0" />

        {/* Animated Text */}
        <motion.span
          variants={{
            rest: { opacity: 0, width: 0, marginLeft: 0 },
            hover: { opacity: 1, width: "auto", marginLeft: 8 },
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="text-sm font-semibold whitespace-nowrap overflow-hidden"
        >
          Membership
        </motion.span>
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop (outside click closes modal) */}
            <motion.div
              className="fixed inset-0 bg-black/40 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />

            {/* Modal Wrapper */}
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)} // fallback close
            >
              {/* Modal Box */}
              <div
                className="w-full max-w-md bg-white rounded-xl shadow-xl"
                onClick={(e) => e.stopPropagation()} // ✅ prevent inside close
              >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b">
                  <h2 className="text-lg font-bold text-gray-900">
                    Premium Membership
                  </h2>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-5 space-y-5">
                  {/* Price */}
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">
                      ₹97,950
                    </div>
                    <div className="text-sm text-gray-400 line-through">
                      ₹1,20,000
                    </div>
                    <div className="text-xs text-green-600 font-medium mt-1">
                      Save ₹22,050 • Lifetime access
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    {features.map((feature, index) => (
                      <div key={index} className="flex gap-3">
                        <CheckCircle className="w-4 h-4 text-pink-600 mt-1" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                    <div className=" ">
                      <button
                        onClick={handleSeeMore}
                        className="inline-flex items-center gap-1 text-pink-600 hover:text-pink-700 text-sm font-medium transition-colors group"
                      >
                        See More
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* Primary CTA Button */}
                  <button
                    onClick={handleJoin}
                    className="w-full bg-pink-600 hover:bg-pink-700 text-white py-3 rounded-lg font-semibold transition"
                  >
                    Join Premium
                  </button>

                  {/* See More Link */}
                  <div className="text-center pt-2">
                    <button
                      onClick={handleSeeMore}
                      className="inline-flex items-center gap-1 text-pink-600 hover:text-pink-700 text-sm font-medium transition-colors group"
                    >
                      See all membership details
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  {/* Footer */}
                  <p className="text-xs text-gray-500 text-center">
                    Secure payment • GST invoice provided
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default PremiumMembershipButton;
