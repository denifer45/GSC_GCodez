import toast from "react-hot-toast";
import Button from "../buttons/Button";
import React, { useState, useRef, useEffect } from "react";

const OtpModal = ({ isOpen, onClose, onVerify, loading, phoneNumber }) => {
  const [otp, setOtp] = useState(Array(6).fill(""));
  const inputRefs = useRef([]);
  const hiddenInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      // ✅ Auto-focus first input when modal opens
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
      setupSmsListener();
    } else {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      setOtp(Array(6).fill(""));
    }

    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [isOpen]);

  // ✅ Close modal on tab switch
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isOpen) {
        console.log("Tab lost focus — closing OTP modal for security.");
        onClose();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isOpen, onClose]);

  const setupSmsListener = () => {
    if ("OTPCredential" in window) {
      abortControllerRef.current = new AbortController();
      const options = {
        otp: { transport: ["sms"] },
        signal: abortControllerRef.current.signal,
      };

      navigator.credentials
        .get(options)
        .then((otpCredential) => {
          if (otpCredential && otpCredential.code) {
            const code = otpCredential.code;
            if (code.length === 6 && /^\d+$/.test(code)) {
              const otpArray = code.split("");
              setOtp(otpArray);
              setTimeout(() => {
                onVerify(code);
              }, 1000);
            }
          }
        })
        .catch((err) => {
          console.log("SMS auto-fill not available:", err.message);
        });
    }
  };

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) inputRefs.current[index + 1].focus();
    if (newOtp.every((d) => d !== "")) {
      const finalOtp = newOtp.join("");
      setTimeout(() => onVerify(finalOtp), 300);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newOtp = [...otp];
      if (otp[index]) {
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1].focus();
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const numbersOnly = pastedData.replace(/\D/g, "").slice(0, 6);
    if (numbersOnly.length === 6) {
      const otpArray = numbersOnly.split("");
      setOtp(otpArray);
      inputRefs.current[5].focus();
      setTimeout(() => onVerify(numbersOnly), 300);
    }
  };

  const handleVerify = () => {
    const finalOtp = otp.join("");
    if (finalOtp.length === 6) onVerify(finalOtp);
    else toast.error("Please enter all 6 digits.");
  };

  const handleAutoFill = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    if (value.length === 6) {
      const arr = value.split("");
      setOtp(arr);
      inputRefs.current[5].focus();
      setTimeout(() => onVerify(value), 300);
    }
  };

  const handleFocus = (e) => {
    e.target.select();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 px-4">
      <div className="bg-white rounded p-10 shadow-2xl w-full max-w-lg relative">
        {/* Close Button */}
        <button
          type="button"
          className="absolute top-3 right-3 text-gray-500 hover:text-pink-600 text-xl font-bold"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-pink-600 text-center mb-2">
          OTP Verification
        </h2>
        <p className="text-center text-gray-700 mb-6">
          Enter the 6-digit code sent to <br />
          <span className="font-medium">{phoneNumber}</span>
        </p>

        {/* Hidden input for mobile autofill */}
        <input
          ref={hiddenInputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          className="absolute opacity-0 pointer-events-none w-0 h-0"
          onChange={handleAutoFill}
          aria-hidden="true"
        />

        {/* OTP input boxes */}
        <div className="flex justify-center gap-2 mb-6">
          {otp.map((digit, i) => (
            <input
              key={i}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              ref={(el) => (inputRefs.current[i] = el)}
              onChange={(e) => handleChange(e.target.value, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onPaste={handlePaste}
              onFocus={handleFocus}
              disabled={loading}
              className={`md:w-14 md:h-14 w-12 h-12 border-2 rounded text-center text-2xl font-semibold focus:outline-none focus:ring-2 focus:ring-pink-600 caret-transparent transition-colors duration-200 ${loading ? "bg-gray-100 text-gray-400 border-gray-300" : "border-pink-500"
                }`}
              style={{ caretColor: "transparent" }}
              aria-label={`Digit ${i + 1} of OTP`}
            />
          ))}
        </div>

        {/* Verify Button */}
        <Button
          onSubmit={handleVerify}
          isLoading={loading}
          disabled={loading}
          style="w-full bg-pink-600 btn text-white hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded font-semibold"
          text={loading ? 'Verifying...' : 'Verify'}
        />
      </div>
    </div>
  );
};

export default OtpModal;
