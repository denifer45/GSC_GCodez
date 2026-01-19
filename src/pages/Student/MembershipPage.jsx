import React, { useState } from "react";
import {
  CheckCircle,
  Clock,
  Award,
  Zap,
  Target,
  Shield,
  X,
  PartyPopper,
  Sparkles,
  Crown,
  Star,
  TrendingUp,
  Users,
  Gift,
  ShieldCheck,
  BadgeCheck,
  BookOpen,
  Globe,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuthStore } from "../../stores/authStore";
import Button from "../../components/buttons/Button";
import {
  useGetAllMemberships,
  useSubscribeMembership,
  useVerifyMembershipPayment,
} from "../../hooks/mutations/useMembership";
import { useGetUserKyc } from "../../hooks/mutations/useKYC";
import AgreementSection from "../../components/sections/AgreementSection";
import KYCTable from "../../components/tables/KYCTable";
import AgreementPDF from "../../assets/pdfs/agreement.pdf";

const Membership = () => {
  const [selectedMembership, setSelectedMembership] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  const { user } = useAuthStore();

  const { data = [], isLoading, isError } = useGetAllMemberships();

  const { data: kycResponse } = useGetUserKyc(user?.id);

  // Extract KYC data from response
  const kycData = kycResponse?.data || {
    photo: { status: "Pending", comment: "", url: "" },
    aadhar: { status: "Pending", comment: "", url: "" },
    pan: { status: "Pending", comment: "", url: "" },
    degree: { status: "Pending", comment: "", url: "" },
    document: { status: "Pending", comment: "", url: "" } // For agreement
  };

  const { mutate: subscribeMembership, isLoading: isSubscribing } =
    useSubscribeMembership(
      selectedMembership?._id,
      handlePaymentRequired,
      () => {
        setSelectedMembership(null);
      }
    );

  const { mutate: verifyPayment } = useVerifyMembershipPayment(() => {
    setSelectedMembership(null);
    setShowSuccessModal(true);
  });

  const membershipsData = data?.data || [];

  const handleSubscribeClick = (membership) => {
    setSelectedMembership(membership);
    subscribeMembership();
  };

  function handlePaymentRequired(paymentData) {
    const { order, razorpayKey, membership } = paymentData;

    const options = {
      key: razorpayKey,
      amount: order.amount,
      currency: order.currency,
      name: "Membership Subscription",
      description: membership.name,
      order_id: order.id,
      handler: function (response) {
        verifyPayment({
          membershipId: membership.id,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
      },
      prefill: {
        name: user?.name || "",
        email: user?.email || "",
      },
      theme: {
        color: "#3B82F6",
      },
      modal: {
        ondismiss: function () {
          toast.error("Payment cancelled");
          setSelectedMembership(null);
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  const priceFormat = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleAgreementSubmit = () => {
    toast.success("Agreement uploaded! Waiting for admin approval.");
  };

  const handleKYCUpload = () => {
    toast.success("KYC documents uploaded! Waiting for admin approval.");
  };

  // Features from MembershipDetails
  const features = [
    {
      icon: <Clock className="w-5 h-5" />,
      title: "Lifetime Access",
      description: "Once you join, you get lifetime access to all content and future updates",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "Paid Courses Free",
      description: "Access to most of our paid courses without additional charges",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <Target className="w-5 h-5" />,
      title: "Career Guidance",
      description: "Personalized career roadmap and skill assessment",
      color: "from-orange-500 to-red-500",
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Real Office Culture",
      description: "Experience actual corporate workflow and team collaboration",
      color: "from-indigo-500 to-blue-500",
    },
    {
      icon: <Award className="w-5 h-5" />,
      title: "Senior Mentorship",
      description: "Mentorship from industry experts with 10+ years experience",
      color: "from-yellow-500 to-orange-500",
    },
    {
      icon: <Globe className="w-5 h-5" />,
      title: "Client Projects",
      description: "Work on real client projects for professional portfolio",
      color: "from-teal-500 to-green-500",
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Resume & Interview",
      description: "Professional resume building and mock interviews",
      color: "from-red-500 to-pink-500",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Live Support",
      description: "24/7 support for projects and technical queries",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: "Certification",
      description: "Industry recognized certificates for skills and projects",
      color: "from-violet-500 to-purple-500",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading memberships...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load memberships
          </h3>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    );
  }

  // Check if user has subscribed to any membership
  const userEnrollment = membershipsData
    .flatMap((m) => m.enrollments || [])
    .find((e) => e.userId === user?.id);

  const subscribedMembership = membershipsData.find((m) =>
    m.enrollments?.some((e) => e.userId === user?.id)
  );

  // Determine what to show
  const showAgreementSection = userEnrollment && !userEnrollment.isAgreementSigned;
  const showKYCSection = userEnrollment && userEnrollment.isAgreementSigned && !userEnrollment.isKYCVerified;
  const showMembershipCard = userEnrollment && userEnrollment.isAgreementSigned && userEnrollment.isKYCVerified;
  const showMembershipPlans = !userEnrollment;

  return (
    <div className="space-y-6 min-h-screen">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 min-h-screen flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <PartyPopper className="w-10 h-10 text-green-600" />
              </div>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Payment Successful!
              </h2>
              <p className="text-gray-600 leading-relaxed">
                Your membership subscription has been confirmed. Please complete the agreement process to continue.
              </p>
            </div>

            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full bg-pink-600 text-white py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          {showMembershipPlans ? "Membership Plans" : "My Membership"}
        </h1>
        <p className="text-gray-600">
          {showMembershipPlans
            ? "Choose the plan that fits your learning goals"
            : "Complete your membership registration process"}
        </p>
      </div>

      {/* Agreement Section */}
      {showAgreementSection && (
        <AgreementSection
          onSubmit={handleAgreementSubmit}
          agreementPdfUrl={AgreementPDF}
          comment={kycData?.document?.comment}
          status={kycData?.document?.status}
        />
      )}

      {/* KYC Section */}
      {showKYCSection && (
        <KYCTable kycData={kycData} onUpload={handleKYCUpload} />
      )}

      {/* Membership Card */}
      {showMembershipCard && subscribedMembership && (
        <div className="bg-white rounded-xl shadow-lg border-2 border-green-500 overflow-hidden">
          <div className="bg-linear-to-r from-pink-500 to-purple-600 p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold mb-2">
                  {subscribedMembership.name}
                </h3>
                <div className="flex items-center gap-2 text-blue-100">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{subscribedMembership.duration}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-green-500 rounded-full text-xs font-semibold">
                <CheckCircle className="w-4 h-4" />
                Active
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-3 gap-4 mb-6">
              {features.slice(0, 6).map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{feature.title}</h4>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-green-700 font-semibold">
                  🎉 Your membership is fully activated!
                </p>
                <p className="text-sm text-green-600 mt-1">
                  Enrolled on {new Date(userEnrollment.enrolledAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Membership Plans Grid */}
      {showMembershipPlans && (
        <>
          {membershipsData.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="text-center py-16">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No memberships available
                </h3>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {membershipsData.map((membership) => {
                const isSubscribed = membership.enrollments?.some(
                  (enrollment) => enrollment.userId === user?.id
                );

                return (
                  <div
                    key={membership._id}
                    onMouseEnter={() => setHoveredCard(membership._id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:border-pink-500 hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="flex">
                      {/* Left: Membership Header and Features */}
                      <div className="flex-1">
                        <div className="bg-linear-to-r from-pink-500 to-purple-600 p-6 text-white">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-2xl font-bold mb-2">
                                {membership.name}
                              </h3>
                              <div className="flex items-center gap-2 text-blue-100">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm">{membership.duration}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-6">
                          <div className="grid grid-cols-3 gap-4">
                            {features.slice(0, 6).map((feature, index) => (
                              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                <div className={`p-2 rounded-lg bg-gradient-to-r ${feature.color}`}>
                                  {feature.icon}
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-900 text-sm">{feature.title}</h4>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Price and Subscribe Button */}
                      <div className="w-80 border-l border-gray-200 flex flex-col">
                        <div className="p-6 flex-1">
                          <div className="mb-4">
                            <p className="text-sm text-gray-600 mb-1">Total Price</p>
                            <div className="text-3xl font-bold text-pink-600">
                              {priceFormat(membership.price)}
                            </div>
                          </div>
                          
                          <p className="text-gray-600 text-sm mb-6">
                            {membership.description}
                          </p>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-gray-700">All Features Included</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-gray-700">One-time Payment</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-gray-700">Lifetime Access</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-6 border-t border-gray-200">
                          <Button
                            text="Subscribe Now"
                            style="bg-pink-600 text-white hover:bg-pink-700 w-full"
                            isLoading={
                              isSubscribing &&
                              selectedMembership?._id === membership._id
                            }
                            onSubmit={() => handleSubscribeClick(membership)}
                            disabled={isSubscribing}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Membership;