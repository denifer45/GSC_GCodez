import React from "react";

const CancellationAndRefund = () => {
  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-10 xl:px-20 flex text-base sm:text-[16px] md:text-[17px] lg:text-[18px] flex-col gap-4 sm:gap-5">
      {/* Center-aligned and bold heading */}
      <div className="text-center mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-gray-800">
          Cancellation & Refund Policy
        </h1>
      </div>

      <div className="space-y-3 sm:space-y-4">
        <p>
          This document outlines the Cancellation and Refund Policy for Online
          Training Platform . By enrolling in any course on our platform, you
          agree to the terms outlined in this policy.
        </p>
      </div>

      <div className="space-y-4 sm:space-y-6">
        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            Important Notice: Strict No Refund Policy
          </h1>
          <div className="bg-red-50 border border-red-200 p-3 sm:p-4 rounded-lg">
            <p className="font-semibold text-red-700 text-sm sm:text-base">
              ALL PAYMENTS FOR ONLINE COURSES ARE FINAL AND NON-REFUNDABLE. Once
              you enroll in a course and access is granted, no cancellations or
              refunds will be issued under any circumstances.
            </p>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            1. No Refund Policy for Online Courses
          </h1>
          <div className="space-y-3">
            <p>
              We operate on a strict{" "}
              <span className="text-black font-bold">"No Refund"</span> policy
              for all online courses and training programs. Once you complete
              the payment and course access is granted, the transaction is
              final.
            </p>
            <p className="font-semibold text-gray-700 text-sm sm:text-base">
              No refunds will be issued for:
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                Change of mind or decision after purchase
              </li>
              <li className="text-sm sm:text-base">
                Non-usage of the course after enrollment
              </li>
              <li className="text-sm sm:text-base">
                Partial completion of the course
              </li>
              <li className="text-sm sm:text-base">
                Dissatisfaction with course content or teaching methodology
              </li>
              <li className="text-sm sm:text-base">
                Technical issues that are resolved within a reasonable timeframe
              </li>
              <li className="text-sm sm:text-base">
                Inability to complete the course within the access period
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            2. Course Access & Delivery
          </h1>
          <div className="space-y-3">
            <p>
              All our courses are delivered digitally through our online
              learning platform. Upon successful payment, you will receive
              immediate access to the course materials.
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                Course access is granted immediately after payment confirmation
              </li>
              <li className="text-sm sm:text-base">
                Access duration is specified on the course page (e.g., lifetime
                access, 1-year access)
              </li>
              <li className="text-sm sm:text-base">
                You can access course materials 24/7 during your access period
              </li>
              <li className="text-sm sm:text-base">
                Access is tied to your registered account and cannot be
                transferred
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            3. Technical Support for Access Issues
          </h1>
          <div className="space-y-3">
            <p>
              If you experience technical issues accessing your course, we
              provide support to resolve the problem but this does not entitle
              you to a refund.
            </p>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
              <p className="font-semibold text-gray-700 mb-2 text-sm sm:text-base">
                Our support team will help with:
              </p>
              <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2 mb-3">
                <li className="text-sm sm:text-base">
                  Troubleshooting login and access issues
                </li>
                <li className="text-sm sm:text-base">
                  Resolving video playback problems
                </li>
                <li className="text-sm sm:text-base">
                  Assisting with downloadable materials
                </li>
                <li className="text-sm sm:text-base">
                  Answering platform-related questions
                </li>
              </ul>
              <p className="text-sm sm:text-base">
                Contact support at:{" "}
                <span className="font-semibold text-black">
                  support@gcodez.com
                </span>
              </p>
            </div>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            4. Course Transfers & Sharing
          </h1>
          <p>
            Course enrollment is strictly personal and non-transferable. You
            cannot transfer your course access to another person under any
            circumstances. Sharing login credentials or course materials
            violates our terms of service and may result in account termination.
          </p>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            5. Course Updates & Modifications
          </h1>
          <div className="space-y-3">
            <p>
              We reserve the right to update, modify, or improve course content
              at any time. These updates will be available to all enrolled
              Associates during their access period.
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
              <li className="text-sm sm:text-base">
                We may add new content, update existing materials, or improve
                course structure
              </li>
              <li className="text-sm sm:text-base">
                In rare cases, we may discontinue a course and provide
                alternative access
              </li>
              <li className="text-sm sm:text-base">
                Changes to course content do not entitle you to a refund
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            6. Payment Security
          </h1>
          <div className="space-y-3">
            <p>
              We use secure payment gateways to process all transactions. Your
              payment information is encrypted and protected.
            </p>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
              <p className="font-semibold text-gray-600 mb-2 text-sm sm:text-base">
                Before you enroll, ensure:
              </p>
              <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
                <li className="text-sm sm:text-base">
                  You have read the course description and requirements
                </li>
                <li className="text-sm sm:text-base">
                  You meet any prerequisites mentioned
                </li>
                <li className="text-sm sm:text-base">
                  You have the necessary equipment and internet connection
                </li>
                <li className="text-sm sm:text-base">
                  You understand this is a NON-REFUNDABLE purchase
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            7. User Acknowledgement
          </h1>
          <div className="bg-yellow-50 border border-yellow-200 p-3 sm:p-4 rounded-lg">
            <p className="font-bold text-gray-700 text-sm sm:text-base">
              By enrolling in any course on our platform, you acknowledge and
              agree that:
            </p>
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2 mt-2">
              <li className="text-sm sm:text-base">
                You have read and understood this NO REFUND policy
              </li>
              <li className="text-sm sm:text-base">
                All payments are final and non-refundable
              </li>
              <li className="text-sm sm:text-base">
                You will not request a refund under any circumstances
              </li>
              <li className="text-sm sm:text-base">
                You accept the digital nature of our services
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h1 className="font-bold text-lg sm:text-xl md:text-[22px] lg:text-[25px] text-gray-700 mb-2 sm:mb-3">
            8. Contact Information
          </h1>
          <div className="space-y-3">
            <p>
              For any questions about this policy or if you need technical
              support, please contact us:
            </p>
            <div className="bg-gray-100 p-3 sm:p-4 rounded-lg">
              <p className="mb-2 text-sm sm:text-base">
                <span className="font-semibold">Email:</span>{" "}
                <a
                  href="mailto:info@gcodez.com"
                  className="text-blue-600 hover:underline break-words"
                >
                  info@gcodez.com
                </a>
              </p>
              <p className="text-sm sm:text-base">
                <span className="font-semibold">Response Time:</span> We aim to
                respond to all queries within 24-48 hours
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 sm:p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-lg">
          <div className="flex items-start sm:items-center gap-3 mb-2">
            <div className="bg-red-100 p-1.5 sm:p-2 rounded-full flex-shrink-0">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-red-800">
              Final Reminder
            </h3>
          </div>
          <p className="text-sm sm:text-base">
            Please review all course details carefully before making a purchase.
            Once you click "Enroll" and complete the payment, you are agreeing
            to this{" "}
            <span className="font-bold text-red-700">
              STRICT NO REFUND POLICY
            </span>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default CancellationAndRefund;
