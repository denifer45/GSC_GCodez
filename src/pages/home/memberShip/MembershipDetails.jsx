import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../stores/authStore";
import {
  Clock,
  BookOpen,
  Target,
  Users,
  Award,
  Globe,
  Shield,
  Zap,
  TrendingUp,
  ShieldCheck,
  FileCheck,
  Percent,
  Tag,
} from "lucide-react";

const MembershipDetails = () => {
  const [activeFeature, setActiveFeature] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const navigate = useNavigate();

  // Get the isAuthenticated method from the store
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const features = [
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Lifetime Access",
      description:
        "Once you join, you get lifetime access to all content and future updates",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: "Most Paid Courses Free",
      description:
        "Access to most of our paid courses without any additional charges",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Career Guidance",
      description:
        "Personalized career roadmap, growth planning, and skill assessment",
      color: "from-orange-500 to-red-500",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Real Office Culture",
      description:
        "Experience actual corporate workflow, team collaboration, and agile methodology",
      color: "from-indigo-500 to-blue-500",
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Senior Developer Mentorship",
      description:
        "Mentorship from industry experts with 10+ years of experience",
      color: "from-yellow-500 to-orange-500",
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Direct Client Projects",
      description:
        "Work on real client projects and build your professional portfolio",
      color: "from-teal-500 to-green-500",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Resume & Interview Prep",
      description:
        "Professional resume building and mock interview sessions with HR experts",
      color: "from-red-500 to-pink-500",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Live Project Support",
      description:
        "24/7 support for your projects, assignments, and technical queries",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Skill Certification",
      description:
        "Industry recognized certificates for all completed skills and projects",
      color: "from-violet-500 to-purple-500",
    },
  ];

  // Auto-rotate features every 5 seconds
  useEffect(() => {
    if (!isAutoRotating) return;

    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 3000); // 3 seconds

    return () => clearInterval(interval);
  }, [isAutoRotating, features.length]);

  // Handle button click - check authentication
  const handleJoinClick = () => {
    if (isAuthenticated()) {
      // User is logged in → redirect to student membership
      navigate("/student/membership");
    } else {
      // User NOT logged in → redirect to login
      navigate("/login");
    }
  };

  // Handle manual feature selection
  const handleFeatureClick = (index) => {
    setActiveFeature(index);
    setIsAutoRotating(false); // Stop auto-rotation when user manually selects

    // Restart auto-rotation after 10 seconds of inactivity
    setTimeout(() => {
      setIsAutoRotating(true);
    }, 10000);
  };

  // Handle next feature manually
  const handleNextFeature = () => {
    setActiveFeature((prev) => (prev + 1) % features.length);
    setIsAutoRotating(false);
    setTimeout(() => setIsAutoRotating(true),);
  };

  // Handle previous feature manually
  const handlePrevFeature = () => {
    setActiveFeature((prev) => (prev - 1 + features.length) % features.length);
    setIsAutoRotating(false);
    setTimeout(() => setIsAutoRotating(true), 10000);
  };

  return (
    <div className="px-2 md:px-0">
      <div className="">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Feature Details (2/3 width) - Hidden on mobile */}
          <div className="hidden lg:block lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-4 md:p-6 border border-gray-200"
            >
              {/* Auto-rotation indicator */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">

                  {/* <span className="text-sm text-gray-600">
                    {isAutoRotating
                      ? "Auto-rotating every 5s"
                      : "Click features to select"}
                  </span> */}
                </div>


              </div>

              {/* Active Feature Display with Animation */}
              <div className="mb-8">
                <motion.div
                  key={activeFeature}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className={`p-6 rounded-2xl bg-gradient-to-r ${features[activeFeature].color} text-white`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-white/20 rounded-xl">
                        {features[activeFeature].icon}
                      </div>
                      <h3 className="text-2xl font-bold">
                        {features[activeFeature].title}
                      </h3>
                    </div>
                    <div className="text-white/70 text-sm">
                      {activeFeature + 1} / {features.length}
                    </div>
                  </div>
                  <p className="text-lg opacity-90">
                    {features[activeFeature].description}
                  </p>
                </motion.div>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {features.map((feature, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleFeatureClick(index)}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${activeFeature === index
                      ? `border-pink-500 bg-pink-50 transform scale-105 shadow-lg`
                      : "border-gray-200 hover:border-pink-300 hover:bg-gray-50"
                      }`}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div
                        className={`p-3 rounded-full bg-gradient-to-r ${feature.color} text-white mb-3`}
                      >
                        {feature.icon}
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-1 text-sm">
                        {feature.title}
                      </h4>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right: Membership Pricing Card (1/3 width) - Full width on mobile */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-pink-500 rounded-2xl shadow-2xl p-4 md:p-6 text-white lg:sticky lg:top-8"
            >
              {/* Badge */}
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm font-medium backdrop-blur-sm mb-4">
                  <Tag className="w-4 h-4" />
                  LIMITED TIME OFFER
                </div>
                <h2 className="text-3xl font-bold mb-2">Membership Program</h2>
                <p className="text-gray-300">One payment, lifetime access</p>
              </div>

              {/* Pricing Section */}
              <div className="mb-8">
                <div className="text-5xl font-bold mb-2">₹97,950</div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl text-white line-through">
                    ₹1,20,000
                  </span>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                    Save ₹22,050
                  </span>
                </div>

                {/* GST Information */}
                <div className="flex items-center gap-2 text-white text-sm mt-4 p-3 bg-white/5 rounded-lg">
                  <Percent className="w-4 h-4" />
                  <span>Including 18% GST: ₹14,931</span>
                </div>

                <div className="flex items-center gap-2 text-white text-sm mt-2">
                  <FileCheck className="w-4 h-4" />
                  <span>Invoice with GSTIN provided</span>
                </div>
              </div>

              {/* Payment Security */}
              <div className="mb-6 p-4 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="w-5 h-5 text-green-400" />
                  <span className="font-medium">Secure Payment</span>
                </div>
                <p className="text-white text-sm">
                  All major payment methods accepted. 256-bit SSL encryption.
                </p>
              </div>

              {/* Action Button */}
              <button
                onClick={handleJoinClick}
                className="w-full py-4 bg-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] mb-4"
              >
                Join Membership Program
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MembershipDetails;