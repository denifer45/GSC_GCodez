import React from "react";

const ContactUs = () => {
  return (
    <div className="p-4 md:p-10 px-4 md:px-20 flex text-[16px] md:text-[18px] flex-col gap-5">
      {/* Center-aligned and bold heading */}
      <div className="text-center mb-4">
        <h1 className="text-xl md:text-2xl lg:text-3xl font-bold tracking-tight text-gray-800">
          Contact Us
        </h1>
      </div>

      <p className="text-justify md:text-left px-2 md:px-0">
        Gcodez of Technology is always here to assist you. You can
        reach us through any of the following contact details or visit one of
        our offices.
      </p>

      {/* Development Center - Centered */}
      <div className="text-center my-2 md:my-4">
        <h2 className="font-bold text-[20px] md:text-[25px] text-gray-700">
          Development Center
        </h2>
      </div>

      {/* Address and Registered Address - Side by side */}
      <div className="flex flex-col md:flex-row justify-between gap-6 md:gap-8 p-4 md:p-14">
        <div className="p-4 md:p-6 px-4 md:px-10 rounded-lg bg-gray-50 md:bg-transparent">
          <h3 className="font-bold text-lg mb-4 text-gray-800 pb-2 border-b md:border-none">
            Address:
          </h3>
          <div className="space-y-2">
            <p>Office Number: 423, Workafella</p>
            <p>No.51, Rajiv Gandhi Salai (OMR)</p>
            <p>Rattha Tek Meadows, Tower A,</p>
            <p>Ground Floor, Sholinganallur,</p>
            <p>Chennai - 600 119, TN, India.</p>
            <div className="mt-4 pt-4 border-t">
              <p className="font-semibold">Phone:</p>
              <p>+91 9363023561 / 62</p>
              <p className="font-semibold mt-2">Email:</p>
              <a
                href="mailto:info@gcodez.com.com"
                className="text-blue-600 hover:underline break-all"
              >
                info@gcodez.com
              </a>
            </div>
          </div>
        </div>
        <div className="p-4 md:p-6 px-4 md:px-12 rounded-lg bg-gray-50 md:bg-transparent">
          <h3 className="font-bold text-lg mb-4 text-gray-800 pb-2 border-b md:border-none">
            Registered Address:
          </h3>
          <div className="space-y-2">
            <p>No.54/14, Tiruppur Kumaran Street,</p>
            <p>Vyasarpadi, Perambur Taluk,</p>
            <p>Chennai - 600 039, TN, India.</p>
          </div>
        </div>
      </div>

      {/* Our Branches - Centered */}
      <div className="text-center my-4 md:my-6">
        <h1 className="font-bold text-[20px] md:text-[25px] text-gray-700">
          Our Branches
        </h1>
      </div>

      {/* Branches - Side by side */}
      <div className="flex flex-col md:flex-row justify-between gap-6 md:gap-8 p-4 md:p-14">
        <div className="p-4 md:p-6 px-4 md:px-10 rounded-lg bg-gray-50 md:bg-transparent">
          <h2 className="font-bold text-[18px] md:text-[22px] text-gray-700 mb-4 pb-2 border-b md:border-none">
            United Kingdom
          </h2>
          <div className="space-y-2">
            <p className="font-semibold text-gray-800">Aster Biotech Limited</p>
            <p>106 Alpine Rise, Coventry,</p>
            <p>West Midlands, United Kingdom, CV3 6NR.</p>
          </div>
        </div>
        <div className="p-4 md:p-6 px-4 md:px-10 rounded-lg bg-gray-50 md:bg-transparent">
          <h2 className="font-bold text-[18px] md:text-[22px] text-gray-700 mb-4 pb-2 border-b md:border-none">
            United States
          </h2>
          <div className="space-y-2">
            <p className="font-semibold text-gray-800">
              ASTEK Technology Solution LLC
            </p>
            <p>2820 West Maple Road, Suite 131,</p>
            <p>Troy, MI 48084, United States.</p>
          </div>
        </div>
      </div>

      {/* Training Portal Support */}
      <div className="my-6 md:my-8">
        <h1 className="font-bold text-[20px] md:text-[25px] text-gray-700 mb-4 text-center">
          Training Portal Support
        </h1>
        <div className="p-4 md:p-6 border rounded-lg shadow-sm bg-blue-50">
          <p className="font-semibold text-gray-800 mb-4 text-center md:text-left">
            For training portal related queries, technical support, or course
            assistance:
          </p>
          <ul className="space-y-3">
            <li className="flex items-start">
              <span className="text-blue-600 font-bold mr-2 mt-1">•</span>
              <span className="break-all">
                <span className="font-semibold">Training Support Email:</span>{" "}
                <a
                  href="mailto:support@gcodez.com.com"
                  className="text-blue-600 hover:underline"
                >
                  support@gcodez.com
                </a>
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 font-bold mr-2 mt-1">•</span>
              <span>
                <span className="font-semibold">Response Time:</span> We aim to
                respond to all queries within 24-48 hours during business days
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
