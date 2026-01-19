import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import OtpModal from "../../components/modal/OtpModal";
import Button from "../../components/buttons/Button";
import { useAuthStore } from "../../stores/authStore";
import { useRegister, useVerifyOtp } from "../../hooks/mutations/useAuth";
import GemERPBG2 from "../../assets/images/GemERPBG2.webp";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";


const SignupPage = () => {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);
  const location = useLocation();



  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const phoneFromLogin = params.get("phone");

    if (phoneFromLogin) {
      setPhoneNumber(phoneFromLogin);
    }
  }, [location.search]);


  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const validatePhone = (num) => /^[6-9]\d{9}$/.test(num);

  const { mutate: register, isPending: registerPending } = useRegister(() => {
    setOtpOpen(true);
  });

  const { mutate: verifyOtp, isPending: otpPending } = useVerifyOtp((data) => {
    setOtpOpen(false);
    setAuth(data.token, data.user);
    navigate("/");
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }

    if (!validatePhone(phoneNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    setError("");
    register({ name, phoneNumber, email });
  };

  const handleOtpVerify = async (otp) => {
    verifyOtp({ name, phoneNumber, otp, email });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat bg-fixed"
      style={{ backgroundImage: `url(${GemERPBG2})` }} >

             {/* Back to Home Button - Top Left */}
        <div className="fixed top-5 left-5 z-[100]">
          <Button
            icon={ArrowLeft}
            text="Back to Home"
            onSubmit={() => navigate("/")}
            style="bg-white/80 text-gray-800 px-4 py-2 shadow-md backdrop-blur-md hover:bg-pink-100 hover:text-pink-600 transition-all"
            iconStyle="w-4 h-4"
          />
        </div>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        // whileHover={{ scale: 1.0 }}
        className="relative z-10 w-full max-w-md bg-white/30 backdrop-blur-md border-2 border-white/50 rounded shadow-2xl p-8 mx-4"
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-extrabold text-pink-600 drop-shadow-sm drop-shadow-white tracking-tight mb-2">
            Create Account
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-gray-700 text-sm"
          >
            Start your journey with us
          </motion.p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-5"
        >
          <div className="relative">
            <label className="block text-gray-800 mb-1 font-semibold tracking-wide">
              Full Name
            </label>
            <motion.input
              whileFocus={{ scale: 1.02 }}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Enter your full name"
              className="w-full border border-gray-300/70 rounded px-4 py-3 bg-white/80 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent"
              autoComplete="name"
            />
          </div>
          <div className="relative">
            <label className="block text-gray-800 mb-1 font-semibold tracking-wide">
              Email
            </label>
            <motion.input
              whileFocus={{ scale: 1.02 }}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email address"
              className="w-full border border-gray-300/70 rounded px-4 py-3 bg-white/80 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent"
              autoComplete="name"
            />
          </div>

          <div className="relative">
            <label className="block text-gray-800 mb-1 font-semibold tracking-wide">
              Phone Number
            </label>
            <motion.input
              whileFocus={{ scale: 1.02 }}
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              value={phoneNumber}
              onChange={(e) =>
                setPhoneNumber(e.target.value.replace(/\D/g, ""))
              }
              maxLength={10}
              required
              placeholder="Enter 10-digit mobile number"
              className={`w-full border rounded px-4 py-3 bg-white/80 text-gray-800 shadow-sm focus:outline-none focus:ring-2 ${error
                ? "border-red-500 focus:ring-red-400"
                : "border-gray-300/70 focus:ring-pink-400"
                } focus:border-transparent`}
              autoComplete="tel"
            />
            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-500 text-sm mt-1"
              >
                {error}
              </motion.p>
            )}
          </div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <Button
              isLoading={registerPending}
              disabled={registerPending}
              style="w-full bg-[#F6339A] text-white font-semibold shadow-lg  transition-all duration-300 py-3 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              text={registerPending ? "Sending OTP..." : "Register"}
            />
          </motion.div>
        </motion.form>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-gray-800 mt-6 text-sm"
        >
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-pink-600 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-pink-500 rounded"
          >
            Login
          </Link>
        </motion.p>
      </motion.div>

      <OtpModal
        isOpen={otpOpen}
        loading={otpPending}
        onClose={() => setOtpOpen(false)}
        onVerify={handleOtpVerify}
        phoneNumber={phoneNumber}
      />
    </div>
  );
};

export default SignupPage;