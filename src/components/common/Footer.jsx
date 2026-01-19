import React from "react";
import { FaExclamationTriangle } from "react-icons/fa";

// icons
import {
  FaYoutube,
  FaTwitter,
  FaFacebookF,
  FaLinkedinIn,
  FaInstagram,
  FaPhoneAlt,
} from "react-icons/fa";
import { MdKeyboardArrowRight, MdOutlineEmail } from "react-icons/md";
import { HiMapPin } from "react-icons/hi2";
import { Link } from "react-router-dom";

const Footer = () => {
  const getCurrentYear = new Date().getFullYear();

  const openGoogleMap = () => {
    const latitude = 12.906523903196174;
    const longitude = 80.226446075762;
    const googleMapUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
    window.open(googleMapUrl, "_blank");
  };

  return (
    <div className="w-full overflow-hidden">
      {/* 🔴 SCROLLING NOTICE BAR */}
      <div className="w-full bg-[#F6339A] overflow-hidden">
        <div className="whitespace-nowrap animate-marquee py-2 text-white font-semibold text-sm md:text-base tracking-wide flex items-center">
          <span className="mx-10 inline-flex items-center gap-3">
            <FaExclamationTriangle className="text-yellow-300 animate-pulse" />
            Kindly Note That Amount Is Non-Refundable
          
            {/* STRICTLY NO REFUNDABLE
      <FaExclamationTriangle className="text-yellow-300 animate-pulse" /> */}
          </span>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="w-full bg-[#222429] text-white justify-evenly flex flex-col md:flex-row py-10 px-4 gap-10">
        {/* About Us */}
        <div className="w-full md:w-1/2 lg:w-1/4">
          <h1 className="font-bold uppercase mb-3 text-2xl md:text-3xl text-white">
            About Us
          </h1>
          <p className="text-gray-400">
            At <span className="text-white font-semibold">Gcodez </span>, we
            empower individuals through our{" "}
            <span className="text-white font-semibold">
              Work Integrated Learning Programs
            </span>
            , delivering structured, industry-aligned training that combines
            high-quality instructional content with real-world project
            experience to support long-term career advancement.
          </p>
          <h1 className="my-3 text-white">FOLLOW US</h1>
          <div className="flex gap-3 flex-wrap">
            <Link
              to="https://x.com/gemstonecommu?t=SVy1QBWT530uUov111nIUg&s=09"
              target="_blank"
              className="flex items-center justify-center  w-10 h-10 bg-[#F6339A] rounded hover:bg-[#e02b8a]"
            >
              <FaTwitter size={20} color="#222429" />
            </Link>

            <Link
              to="https://www.facebook.com/profile.php?id=61556405768623&mibextid=JRoKGi"
              target="_blank"
              className="flex items-center justify-center w-10 h-10 bg-[#F6339A] rounded hover:bg-[#e02b8a]"
            >
              <FaFacebookF size={20} color="#222429" />
            </Link>

            <Link
              to="https://www.linkedin.com/company/gemstone-communications-official/"
              target="_blank"
              className="flex items-center justify-center w-10 h-10 bg-[#F6339A] rounded hover:bg-[#e02b8a]"
            >
              <FaLinkedinIn size={20} color="#222429" />
            </Link>

            <Link
              to="https://www.instagram.com/gemstonecommunications?igsh=MWNxZ2ZweWJidGEzdw=="
              target="_blank"
              className="flex items-center justify-center w-10 h-10 bg-[#F6339A] rounded hover:bg-[#e02b8a]"
            >
              <FaInstagram size={20} color="#222429" />
            </Link>

            <Link
              to="https://www.youtube.com/@gemstonecommunication"
              target="_blank"
              className="flex items-center justify-center w-10 h-10 bg-[#F6339A] rounded hover:bg-[#e02b8a]"
            >
              <FaYoutube size={20} color="#222429" />
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div className="w-full md:w-1/2 lg:w-1/4 flex flex-col gap-3">
          <h1 className="font-bold uppercase text-2xl md:text-3xl mb-2 text-white">
            Quick Links
          </h1>
          {[
            { label: "Terms & Conditions", to: "/terms" },
            { label: "Privacy Policy", to: "/PrivacyPolicy" },
            { label: "Cancellation & Refund", to: "/Cancellation-refund" },
            { label: "ShippingPolicy", to: "/ShippingPolicy" },
            { label: "Contact Us", to: "/contactus" },
          ].map((link, i) => (
            <div key={i} className="flex items-center gap-1">
              <MdKeyboardArrowRight size={20} className="text-[#F6339A]" />
              <Link
                to={link.to}
                className="text-gray-400 hover:text-[#F6339A] hover:underline"
              >
                {link.label}
              </Link>
            </div>
          ))}
        </div>

        {/* Contact Info */}
        <div className="w-full md:w-1/2 lg:w-[30%] flex flex-col gap-4">
          <h1 className="font-bold uppercase text-2xl md:text-3xl mb-2 text-white">
            Contact Address
          </h1>

          <div className="flex items-center gap-2">
            <FaPhoneAlt className="text-[#F6339A] pb-1" size={16} />
            <div className="flex flex-wrap gap-1">
              <span className="text-gray-400 font-bold text-sm">Phone: </span>
              <a
                href="tel:+919363023561"
                className="text-[#F6339A] font-bold text-sm hover:underline hover:text-white transition-colors"
              >
                +91 9363023561
              </a>
              <span className="text-gray-400">/</span>
              <a
                href="tel:+919363023562"
                className="text-[#F6339A] font-bold text-sm hover:underline hover:text-white transition-colors"
              >
                +91 9363023562
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <MdOutlineEmail className="text-[#F6339A]" size={16} />
            <a
              href="mailto:info@gcodez.com.com"
              className="text-gray-400 font-bold  cursor-pointer text-sm hover:text-[#F6339A]"
            >
              Email: info@gcodez.com
            </a>
          </div>

          <div className="flex items-center gap-2">
            <HiMapPin className="text-[#F6339A]" size={16} />
            <button
              onClick={openGoogleMap}
              className="text-gray-400 font-bold cursor-pointer underline hover:text-[#F6339A] text-sm"
            >
              Google Map Location
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="w-full py-4 text-center text-sm bg-[#111111]">
        <p className="text-white">
          &copy; <span className="text-[#F6339A]">{getCurrentYear}</span> All
          Rights Reserved
        </p>
        <p className="text-white">
          Designed & Developed by{" "}
          <a
            href="https://www.gemstonecommunication.com"
            target="_blank"
            className="text-[#F6339A] hover:underline"
          >
            Gemstone Communications
          </a>
        </p>
      </div>

      {/* 🔹 MARQUEE ANIMATION */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          display: inline-block;
          min-width: 100%;
          animation: marquee 14s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Footer;
