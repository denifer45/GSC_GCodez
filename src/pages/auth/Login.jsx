import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OtpModal from "../../components/modal/OtpModal";
import Button from "../../components/buttons/Button";
import { motion } from "framer-motion";
import { useAuthStore } from "../../stores/authStore";
import GemERPBG2 from "../../assets/images/GemERPBG2.webp";
import { useLogin, useVerifyOtp, useForceLogin } from "../../hooks/mutations/useAuth";
import { getDeviceInfo } from "../../utils/deviceInfo";
import { toast } from "react-hot-toast";
import { ArrowLeft } from "lucide-react";


const LoginPage = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);
  const [conflictState, setConflictState] = useState(null);
  const storedCourseId = sessionStorage.getItem('courseId');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const validatePhone = (num) => /^[6-9]\d{9}$/.test(num);

  const { mutate: login, isPending: loginPending } = useLogin(() => {
    setOtpOpen(true);
  });

  const handleSuccessNavigation = (data) => {
    const userRole = data.user?.role?.toLowerCase();
    if (userRole === "trainer") {
      navigate("/trainer/courses");
    } else if (userRole === "admin") {
      navigate("/admin/courses");
    } else if (storedCourseId) {
      navigate(`/student/browse-courses/${storedCourseId}`)
    } else {
      navigate("/student/browse-courses");
    }
  };

  const { mutate: forceLogin, isPending: forceLoginPending } = useForceLogin((data) => {
    setConflictState(null);
    setOtpOpen(false);
    handleSuccessNavigation(data);
  });

  const { mutate: verifyOtp, isPending: otpPending } = useVerifyOtp(
    (data) => {
      setOtpOpen(false);
      setAuth(data.token, data.user);
      handleSuccessNavigation(data);
    },
    (err) => {
      if (err.response && err.response.status === 409 && err.response.data.message === "ACTIVE_SESSION_EXISTS") {
        setConflictState(err.response.data);
        setOtpOpen(false);
      } else {
        const msg = err.response?.data?.message || err.message || "Verification failed";
        toast.error(msg);
        setError(msg);
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validatePhone(phoneNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number");
      return;
    }

    setError("");

    login(
      { phoneNumber },
      {
        onError: (err) => {
          const status = err?.response?.status;
          const backendMsg = err?.response?.data?.message;

          // ✅ USER NOT FOUND → SEND TO SIGNUP
          if (
            status === 404 &&
            backendMsg === "User not found, Please Register"
          ) {
            navigate(`/signup?phone=${phoneNumber}`);
            return;
          }

          // fallback
          const msg =
            backendMsg ||
            err.message ||
            "Login failed";

          toast.error(msg);
          setError(msg);
        },

      }
    );
  };

  const handleOtpVerify = async (otp) => {
    verifyOtp({ phoneNumber, otp, ...getDeviceInfo() });
  };

  const handleForceLogin = () => {
    if (!conflictState) return;
    forceLogin({
      userId: conflictState.userId,
      forceLoginToken: conflictState.forceLoginToken,
      ...getDeviceInfo()
    });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat bg-fixed"
      style={{ backgroundImage: `url(${GemERPBG2})` }}
    >
      {/* Back to Home Button - Top Left */}
      <div className="fixed top-5 left-5 z-100">
        <Button
          icon={ArrowLeft}
          text="Back to Home"
          onSubmit={() => navigate("/")}
          style="bg-white/80 text-gray-800 px-4 py-2 shadow-md backdrop-blur-md hover:bg-pink-100 hover:text-pink-600 transition-all"
          iconStyle="w-4 h-4"
        />
      </div>


      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md bg-white/30 backdrop-blur-md border-2 border-white/50 rounded-lg shadow-2xl p-8 mx-4"
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-extrabold text-pink-600 drop-shadow-white drop-shadow-sm tracking-tight mb-2">
            Login
          </h1>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-gray-800 mb-1 font-semibold tracking-wide">
              Phone Number
            </label>
            <input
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
              className={`w-full border rounded px-4 py-3 bg-white/70 text-gray-800 shadow-sm focus:outline-none focus:ring-2 ${error
                ? "border-red-500 focus:ring-red-400"
                : "border-gray-300/70 focus:ring-pink-400"
                } focus:border-transparent`}
              autoComplete="tel"
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <Button
              isLoading={loginPending}
              disabled={loginPending}
              style="w-full bg-[#F6339A] text-white font-semibold shadow-lg  transform btn transition-all duration-200 py-3 rounded disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              text={loginPending ? "Sending OTP..." : "Login"}
            />
          </motion.div>
        </form>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-gray-700 mt-6 text-sm"
        >
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-pink-600 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-pink-500 rounded"
          >
            Register
          </Link>
        </motion.p>
      </motion.div>

      <OtpModal
        isOpen={otpOpen}
        onClose={() => setOtpOpen(false)}
        onVerify={handleOtpVerify}
        phoneNumber={phoneNumber}
        loading={otpPending}
      />

      {/* Device Conflict Modal */}
      {/* Device Conflict Modal */}
      {conflictState && (
        <div className="fixed inset-0 flex items-center justify-center z-[60] px-4">
          {/* Dark Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm"
            onClick={() => setConflictState(null)}
          />

          {/* Main Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-md relative overflow-hidden z-10 font-sans"
          >
            {/* Warning Header */}
            <div className="bg-amber-50 p-5 px-6 border-b border-amber-100 flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex flex-shrink-0 items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">Session Conflict</h2>
                <p className="text-amber-700 text-xs font-medium">Single device policy active</p>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                You are currently logged in on another device. To access your account here, you must terminate the existing session.
              </p>

              {/* Device Card */}
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-bl uppercase tracking-wide border-b border-l border-green-100">
                  Active Now
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 text-gray-400">
                    {/* Generice Device Icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-sm mb-1">{conflictState.device.deviceName}</h3>
                    <div className="text-xs text-gray-500 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span>Browser:</span>
                        <span className="font-medium text-gray-700">{conflictState.device.browserName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span>System:</span>
                        <span className="font-medium text-gray-700">{conflictState.device.osName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-gray-100">
                        <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span>Logged in: <span className="text-gray-700">{new Date(conflictState.device.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleForceLogin}
                  disabled={forceLoginPending}
                  className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-semibold shadow-md shadow-pink-200 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
                >
                  {forceLoginPending ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Terminating Session...
                    </>
                  ) : (
                    'Terminate Other Session & Login'
                  )}
                </button>

                <button
                  onClick={() => setConflictState(null)}
                  className="w-full py-2.5 text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors"
                >
                  Cancel & Keep Other Device
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
