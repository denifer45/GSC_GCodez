import React from "react";

const ShippingPolicy = () => {
  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-10 xl:px-20 flex text-base sm:text-[16px] md:text-[17px] lg:text-[18px] flex-col gap-4 sm:gap-5">
      {/* Center-aligned and bold heading */}
      <div className="text-center mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-gray-800">
          Shipping Policy
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-2">
          For Online Classes
        </p>
      </div>

      <div className="space-y-3 sm:space-y-4">
        <p>
          This Shipping Policy outlines the terms and timelines for accessing
          our online classes . Please read this policy carefully as it governs
          how we deliver access to our educational services after your
          enrollment.
        </p>
        <p>
          By enrolling in any of our courses, you agree to the terms outlined in
          this policy. If you do not agree with any part of this policy, please
          do not proceed with your enrollment.
        </p>
      </div>

      <div className="space-y-4 sm:space-y-6">
        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            1. Access Processing Time
          </h1>
          <div className="space-y-3">
            <p>
              All online class enrollments are processed within 1–12 hours after
              successful payment confirmation. You will receive class access
              details via email or WhatsApp.
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                If there is any delay due to technical issues or account
                verification, we will notify you promptly.
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            2. Delivery Timeline (Digital Access)
          </h1>
          <div className="space-y-3">
            <p>
              Since we do not ship physical products, delivery refers to
              providing access to online classes. Estimated delivery for digital
              access:
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                <span className="font-semibold">Instant Access</span> – For
                automated courses
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">1–12 Hours</span> – For manually
                activated courses
              </li>
            </ul>
            <p className="text-sm italic text-gray-600">
              These timelines may vary due to technical issues or server delays.
            </p>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            3. Delivery Charges
          </h1>
          <p>
            There are no shipping or delivery charges, as all products are
            delivered digitally.
          </p>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            4. Access & Delivery Confirmation
          </h1>
          <div className="space-y-3">
            <p>Once your order is processed, you will receive:</p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                Course access link or login details
              </li>
              <li className="text-sm sm:text-base">
                Class schedule (for live sessions)
              </li>
              <li className="text-sm sm:text-base">
                Confirmation email or WhatsApp message
              </li>
            </ul>
            <p className="font-semibold">
              If you do not receive access within the expected timeframe, please
              contact us immediately.
            </p>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            5. Delivery of Digital Products
          </h1>
          <div className="space-y-3">
            <p>All our offerings, including:</p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">Online classes</li>
              <li className="text-sm sm:text-base">Recorded sessions</li>
              {/* <li className="text-sm sm:text-base">E-materials</li>
              <li className="text-sm sm:text-base">Certifications</li> */}
              <li className="text-sm sm:text-base">Digital resources</li>
            </ul>
            <p>
              ...are delivered electronically via email, WhatsApp, or a secure
              online platform. Delivery is typically completed within 1–12 hours
              of payment.
            </p>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            6. Delays and Exceptions
          </h1>
          <div className="space-y-3">
            <p>
              Although we aim to provide instant access, delays may occur due
              to:
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">Server downtime</li>
              <li className="text-sm sm:text-base">High traffic volume</li>
              <li className="text-sm sm:text-base">
                Incorrect email/phone details
              </li>
              <li className="text-sm sm:text-base">
                Payment verification issues
              </li>
            </ul>
            <p>
              We will notify you of any delivery delays and provide updates
              promptly.
            </p>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            7. Issues With Access or Missing Content
          </h1>
          <div className="space-y-3">
            <p>If you face issues such as:</p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">Access link not working</li>
              <li className="text-sm sm:text-base">Login failure</li>
              <li className="text-sm sm:text-base">Missing class materials</li>
            </ul>
            <p>
              Please report the issue within 48 hours of receiving your
              confirmation. Send details to{" "}
              <span className="text-blue-600 break-words">info@gcodez</span>{" "}
              along with your:
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">Order number</li>
              <li className="text-sm sm:text-base">Registered email/phone</li>
              <li className="text-sm sm:text-base">Screenshot of the issue</li>
            </ul>
            <p>We will resolve the issue at the earliest.</p>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            8. Order Cancellations and Modifications
          </h1>
          <div className="space-y-3">
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                Once digital access has been shared, the order cannot be
                cancelled or modified.
              </li>
              <li className="text-sm sm:text-base">
                For changes before access is delivered, contact us immediately
                after your purchase.
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            9. Contact Us
          </h1>
          <div className="space-y-3">
            <p>For any access assistance, please reach out to:</p>
            <div className="bg-gray-50 p-4 rounded-md space-y-2">
              <p>
                Email:{" "}
                <span className="text-blue-600 break-words">
                  info@gcodez.com
                </span>
              </p>
              <p>Phone: +91 9363023561 / 62</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingPolicy;
