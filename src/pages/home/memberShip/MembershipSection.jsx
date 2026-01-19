import React from "react";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import MembershipCard from "./MembershipCard";

const MembershipSection = ({
  filteredMemberships,
  isAuthenticated,
  hasRole,
  isMembershipActive,
  isRecentlyActivated,
  handleActivate,
  handleGoToMembership,
}) => {
  /* ================= EMPTY STATE ================= */
  if (!filteredMemberships || filteredMemberships.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-[55vh] flex items-center justify-center px-4"
      >
        <div className="bg-gradient-to-br from-pink-50 to-purple-50 border border-pink-100 rounded-3xl p-10 max-w-lg w-full text-center shadow-xl">
          
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Crown className="w-8 h-8 text-white" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Membership Plans Available
          </h2>

          {/* Description */}
          <p className="text-gray-600 text-sm leading-relaxed mb-8">
            Membership plans are currently unavailable.
            <br />
            Please check back soon or refresh the page.
          </p>

          {/* Action */}
          <button
            onClick={() => window.location.reload()}
            className="
              px-8 py-3 rounded-xl
              bg-gradient-to-r from-pink-500 to-purple-600
              text-white font-semibold
              hover:opacity-90 hover:scale-[1.02]
              transition-all duration-300
              shadow-lg
            "
          >
            Refresh Memberships
          </button>
        </div>
      </motion.div>
    );
  }

  /* ================= MEMBERSHIP GRID ================= */
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      layout
    >
      {filteredMemberships.map((membership, index) => {
        const membershipId =
          membership._id || membership.membershipId;

        return (
          <motion.div
            key={membershipId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
          >
            <MembershipCard
              membership={membership}
              isStudent={isAuthenticated && hasRole("Student")}
              isActive={
                isAuthenticated &&
                hasRole("Student") &&
                isMembershipActive(membershipId)
              }
              recentlyActivated={isRecentlyActivated(membershipId)}
              handleActivate={handleActivate}
              handleGoToMembership={handleGoToMembership}
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default MembershipSection;
