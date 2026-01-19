import { motion } from "framer-motion";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaPhone,
  FaEnvelope,
  FaWhatsapp,
  FaGlobe,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaUser,
  FaExclamationCircle,
} from "react-icons/fa";
import { useState } from "react";
import { UseSummitContactForm } from "../../hooks/mutations/UseContact";

/* ================= REUSABLE INPUT ================= */
const InputField = ({ icon: Icon, error, ...props }) => (
  <motion.div
    whileFocus={{ scale: 1.02 }}
    className="flex items-center gap-3 border p-3 rounded-xl focus-within:ring-2 focus-within:ring-pink-400 relative"
  >
    <Icon className="text-pink-500 text-lg" />
    <input {...props} className="w-full outline-none bg-transparent" />
    {error && (
      <div className="absolute -bottom-6 left-0 flex items-center gap-1 text-red-500 text-xs">
        <FaExclamationCircle /> {error}
      </div>
    )}
  </motion.div>
);

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    phoneNumber: "",
    email: "",
  });

  const [showErrors, setShowErrors] = useState(false);

  // Initialize the mutation hook
  const {
    mutate: submitContactForm,
    isLoading,
    isError,
  } = UseSummitContactForm();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^[0-9+\-\s]+$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    } else if (formData.phoneNumber.replace(/\D/g, "").length < 10) {
      newErrors.phoneNumber = "Phone number must be at least 10 digits";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.message.trim()) {
      // Optional: If message is required in your backend
      // newErrors.message = "Message is required";
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShowErrors(true);

      // Scroll to top to show errors
      window.scrollTo({ top: 0, behavior: "smooth" });

      return;
    }

    // If validation passes
    setShowErrors(false);
    setErrors({});

    // Prepare data for API - matching your Mongoose schema
    const submissionData = {
      name: formData.name.trim(),
      phoneNumber: formData.phoneNumber.trim(),
      email: formData.email.trim().toLowerCase(), // lowercase as per schema
      message: formData.message.trim(),
      status: "new", // default status
      createdAt: new Date().toISOString(),
      source: "website_contact_form", // optional additional field
    };

    // Submit via API
    submitContactForm(submissionData, {
      onSuccess: (data) => {
        console.log("Form submitted successfully:", data);

        // Reset form on success
        setFormData({
          name: "",
          phoneNumber: "",
          email: "",
          message: "",
        });
      },
      onError: (error) => {
        console.error("Form submission failed:", error);
      },
    });
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-pink-50 flex flex-col items-center p-3 md:p-6">
      {/* Error Alert */}
      {showErrors && Object.keys(errors).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-7xl mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-600"
        >
          <FaExclamationCircle className="text-xl" />
          <span>Please fill in all required fields correctly.</span>
        </motion.div>
      )}
      {/* ================= CONTACT CARD ================= */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-7xl bg-white shadow-2xl rounded-3xl p-4 md:p-8 flex flex-col lg:flex-row gap-8 border border-pink-200/60"
      >
        {/* ================= LEFT SECTION ================= */}
        <div className="w-full lg:w-1/2 flex flex-col gap-6 lg:border-r border-pink-200/50 lg:pr-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-pink-600 mb-2">
              Send Us a Message
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              We would love to hear from you.
            </p>
          </div>

          {/* Inputs */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="relative">
              <InputField
                icon={FaUser}
                type="text"
                name="name"
                placeholder="Your Name *"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                disabled={isLoading}
                required
              />
            </div>

            <div className="relative">
              <InputField
                icon={FaPhone}
                type="tel"
                name="phoneNumber"
                placeholder="Your Phone Number *"
                value={formData.phoneNumber}
                onChange={handleChange}
                error={errors.phoneNumber}
                disabled={isLoading}
                required
              />
            </div>

            <div className="relative">
              <InputField
                icon={FaEnvelope}
                type="email"
                name="email"
                placeholder="Your Email *"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                disabled={isLoading}
                required
              />
            </div>

            <motion.textarea
              whileFocus={{ scale: 1.02 }}
              rows="4"
              name="message"
              placeholder="Your Message *"
              className="border p-3 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              value={formData.message}
              onChange={handleChange}
              disabled={isLoading}
              required
            />

            {/* Button */}
            <motion.button
              type="submit"
              whileHover={{ scale: isLoading ? 1 : 1.05 }}
              whileTap={{ scale: isLoading ? 1 : 0.95 }}
              disabled={isLoading}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-base md:text-lg font-semibold shadow transition ${
                isLoading
                  ? "bg-pink-400 cursor-not-allowed"
                  : "bg-pink-600 hover:bg-pink-700"
              } text-white`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Sending...
                </>
              ) : (
                <>
                  <FaPaperPlane /> Send Message
                </>
              )}
            </motion.button>

            {/* API Error Display */}
            {isError && (
              <div className="text-red-500 text-sm text-center p-2 bg-red-50 rounded-lg">
                Failed to send message. Please try again.
              </div>
            )}
          </form>
        </div>

        {/* ================= RIGHT SECTION ================= */}
        <div className="w-full lg:w-1/2 flex flex-col gap-6">
          <h2 className="text-2xl md:text-3xl font-extrabold text-pink-600">
            Contact Details
          </h2>

          <div className="flex flex-col gap-4 text-sm md:text-lg">
            {/* Phone Numbers with icon hover effect */}
            <div className="flex items-center gap-3">
              <FaPhone className="text-blue-600 text-xl" />
              <div className="flex flex-wrap items-center gap-1">
                <a
                  href="tel:+919363023561"
                  className="hover:text-blue-600 transition-colors duration-300 group"
                >
                  +91 9363023561
                </a>
                <span className="text-gray-400">/</span>
                <a
                  href="tel:+919363023562"
                  className="hover:text-blue-600 transition-colors duration-300 group"
                >
                  +91 9363023562
                </a>
              </div>
            </div>

            <a
              href="mailto:info@gcodez.com"
              className="flex items-center gap-3 hover:text-red-600 transition-colors duration-300"
            >
              <FaEnvelope className="text-red-600 text-xl" />
              info@gcodez.com
            </a>

            <a
              href="https://wa.me/919363023562"
              className="flex items-center gap-3 hover:text-green-600 transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp className="text-green-600 text-xl" />
              Chat on WhatsApp
            </a>

            <a
              href="https://www.gcodez.com"
              className="flex items-center gap-3 hover:text-pink-600 transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaGlobe className="text-blue-600 text-xl" />
              www.gcodez.com
            </a>

            <div className="flex items-start gap-3">
              <FaMapMarkerAlt className="text-purple-600 text-2xl mt-1" />
              <span>
                Tower A, Ground Floor, Office No: 423.51, Rajiv Gandhi Salai,
                OMR, Sholinganallur, Chennai – 600119
              </span>
            </div>
          </div>

          {/* ================= SOCIAL ================= */}
          <div className="flex gap-4 mt-4 flex-wrap">
            {[
              {
                href: "https://www.facebook.com/profile.php?id=61583833986439",
                icon: FaFacebookF,
                bg: "bg-blue-600",
              },
              {
                href: "http://instagram.com/gemvarna",
                icon: FaInstagram,
                bg: "bg-gradient-to-tr from-pink-500 to-purple-600",
              },
              {
                href: "https://www.linkedin.com/company/gemvarna-tech-pvt-limited/",
                icon: FaLinkedinIn,
                bg: "bg-blue-700",
              },
              {
                href: "https://youtube.com/@gemvarnatech",
                icon: FaYoutube,
                bg: "bg-red-600",
              },
            ].map((item, i) => (
              <a
                key={i}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${item.bg} p-3 rounded-full text-white hover:scale-110 transition`}
              >
                <item.icon />
              </a>
            ))}
          </div>
        </div>
      </motion.div>
      {/* ================= MAP ================= */}
      <div className="w-full max-w-7xl mt-8 bg-white rounded-3xl shadow-2xl border border-pink-200/60 overflow-hidden">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1153.287100152869!2d80.22527073723575!3d12.9063823817872!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x426fa7464b5a8535%3A0x74fb9d1467efce76!2sGemstone%20Communications!5e1!3m2!1sen!2sin!4v1767347523702!5m2!1sen!2sin"
          className="w-full h-[300px] md:h-[450px] border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}
