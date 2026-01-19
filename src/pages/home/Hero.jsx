import React, { useState, useEffect } from "react";
import { useAuthStore } from "../../stores/authStore";
import { useNavigate } from "react-router-dom"; 
import PremiumMembershipButton from "../../components/PremiumMembershipButton";

const Hero = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const { isAuthenticated, hasRole, user } = useAuthStore();

    const navigate = useNavigate(); // Add this hook

    useEffect(() => {

      const handleMouseMove = (e) => {
        setMousePosition({
          x: (e.clientX / window.innerWidth - 0.5) * 20,
          y: (e.clientY / window.innerHeight - 0.5) * 20,
        });
      };
      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    const handleEnrollNow = () => {
      if (!isAuthenticated()) {
        // Not logged in - redirect to login
        navigate("/login");
        return;
      }

      // Check user role and navigate accordingly
      if (hasRole("Student")) {
        navigate("/student/browse-courses");
      } else if (hasRole("Trainer")) {
        navigate("/trainer/courses");
      } else if (hasRole("Admin")) {
        navigate("/admin/courses");
      } else {
        // Fallback for authenticated users without specific role
        navigate("/dashboard");
      }
    };


  return (
    <header className="relative bg-gradient-to-r from-[#E50077] to-[#9912F9] text-white overflow-hidden">
      <PremiumMembershipButton />
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse"
          style={{
            animationDuration: "4s",
            transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
            transition: "transform 0.3s ease-out",
          }}
        />
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{
            animationDuration: "6s",
            animationDelay: "1s",
            transform: `translate(${-mousePosition.x}px, ${-mousePosition.y}px)`,
            transition: "transform 0.3s ease-out",
          }}
        />
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-10 md:py-16 relative z-10">
        <div className="flex flex-col md:flex-row items-stretch gap-8">
          {/* LEFT CONTENT */}
          <div className="w-full md:w-1/2 flex flex-col justify-center z-20">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-3 leading-snug animate-[fadeInUp_0.6s_ease-out_both]">
              Transform Your Career with <br />
              Real IT Skills & Hands-On Project Experience
            </h1>

            <p className="md:text-2xl text-xl mb-5 text-slate-200 max-w-xl leading-relaxed animate-[fadeInUp_0.6s_ease-out_0.15s_both]">
              Join our structured training programs designed to build strong
              technical expertise, enhance professional confidence, and prepare
              you for real-world IT opportunities.
            </p>

            <ul className="mb-5 text-slate-200 space-y-1.5 text-sm md:text-lg animate-[fadeInUp_0.6s_ease-out_0.3s_both]">
              <li className="list-inside list-disc">
                Free Introductory Sessions Available{" "}
              </li>
              <li className="list-inside list-disc">
                Advanced Technical Programs Also Offered
              </li>
            </ul>

            {/* BUTTONS SECTION */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 animate-[fadeInUp_0.6s_ease-out_0.4s_both]">
              {/* Enroll Button */}
              <button
                onClick={handleEnrollNow}
                className="px-6 py-4 bg-white text-pink-600 rounded-lg font-semibold hover:bg-pink-100  transition-colors duration-300"
              >
                {isAuthenticated() ? "View Courses" : "Get Started"}
              </button>

              {/* WhatsApp Button */}
              <a
                href="https://wa.me/919363023562"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-6 py-4 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-lg shadow-lg transition-all hover:-translate-y-1"
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                  alt="WhatsApp"
                  className="w-6 h-6"
                />
                WhatsApp Us
              </a>
            </div>

            <div className="mt-6 max-w-xs opacity-40">
              <svg width="160" height="8" viewBox="0 0 160 8" fill="none">
                <rect
                  x="0"
                  y="3"
                  width="160"
                  height="2"
                  rx="1"
                  fill="rgba(255,255,255,0.06)"
                />
              </svg>
            </div>
          </div>

          {/* RIGHT SIDE – IMAGE & ANIMATIONS */}
          <div className="w-full md:w-1/2 z-10 flex-shrink-0 animate-[fadeInRight_0.8s_ease-out_0.25s_both]">
            <div className="relative h-56 sm:h-72 md:h-full md:min-h-[360px]">
              {/* Decorative Circles */}
              <div className="absolute -top-8 -left-8 w-32 h-32 rounded-full border-2 border-pink-400/30 animate-[spin_20s_linear_infinite]" />
              <div className="absolute -top-6 -left-6 w-28 h-28 rounded-full border-2 border-purple-400/20 animate-[spin_15s_linear_infinite_reverse]" />

              {/* Decorative Lines */}
              <svg
                className="absolute -bottom-4 -right-4 w-24 h-24 text-purple-300/30 animate-pulse"
                viewBox="0 0 100 100"
              >
                <line
                  x1="10"
                  y1="50"
                  x2="90"
                  y2="50"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <line
                  x1="50"
                  y1="10"
                  x2="50"
                  y2="90"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>

              <div className="relative group h-full">
                {/* Glow Ring */}
                <div
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-pink-500/20 blur-3xl animate-pulse"
                  style={{ animationDuration: "3s" }}
                />

                {/* Background Shape */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="w-[95%] h-[95%] rounded-[50%] bg-gradient-to-br from-pink-500/10 to-purple-500/10 backdrop-blur-sm"
                    style={{
                      transform: `perspective(1000px) rotateY(${
                        mousePosition.x * 0.2
                      }deg) rotateX(${-mousePosition.y * 0.2}deg)`,
                      transition: "transform 0.3s ease-out",
                    }}
                  />
                </div>

                {/* Main Image */}
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <div
                    className="relative w-full h-full overflow-hidden shadow-2xl group-hover:shadow-pink-500/50 transition-shadow duration-500"
                    style={{
                      borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%",
                      transform: `perspective(1000px) rotateY(${
                        mousePosition.x * 0.3
                      }deg) rotateX(${-mousePosition.y * 0.3}deg)`,
                      transition: "transform 0.3s ease-out",
                      animation: "morph 8s ease-in-out infinite",
                    }}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80"
                      alt="IT Training"
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-600/30 via-transparent to-purple-600/30 mix-blend-overlay" />

                    {/* Scanlines */}
                    <div
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.5) 2px, rgba(255,255,255,0.5) 4px)",
                        animation: "scan 8s linear infinite",
                      }}
                    />

                    {/* Dot Pattern */}
                    <div className="pointer-events-none absolute inset-0 opacity-20">
                      <div
                        className="w-full h-full"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle, white 1px, transparent 1px)",
                          backgroundSize: "20px 20px",
                        }}
                      />
                    </div>

                    {/* Corners */}
                    <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-white/40" />
                    <div className="absolute bottom-4 right-4 w-12 h-12 border-r-2 border-b-2 border-white/40" />
                  </div>
                </div>

                {/* Orbiting Elements */}
                <div
                  className="absolute top-1/4 -right-4 w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 opacity-80 shadow-lg"
                  style={{ animation: "orbit 6s linear infinite" }}
                />
                <div
                  className="absolute bottom-1/4 -left-4 w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 opacity-70 shadow-lg"
                  style={{ animation: "orbit 8s linear infinite reverse" }}
                />

                {/* Sparkles */}
                <div className="absolute top-8 right-8 w-2 h-2 bg-white rounded-full animate-ping" />
                <div className="absolute bottom-12 left-12 w-2 h-2 bg-white rounded-full animate-ping" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes morph {
          0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
          50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
        }

        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(100px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(100px) rotate(-360deg); }
        }

        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </header>
  );
};

export default Hero;
