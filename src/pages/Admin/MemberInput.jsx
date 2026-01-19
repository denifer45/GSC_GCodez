import React, { useState, useEffect } from "react";
import Button from "../../components/buttons/Button";
import { X, Crown } from "lucide-react";

const MemberInput = ({
  setShowForm,
  editData,
  isEdit = false,
  onSubmit,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    membershipType: "Premium",
  });

  const [errors, setErrors] = useState({});

  /* ================= PREFILL ================= */
  useEffect(() => {
    if (isEdit && editData) {
      setFormData({
        name: editData.name || "",
        email: editData.email || "",
        phoneNumber: editData.phoneNumber || "",
        membershipType: editData.membershipType || "Premium",
      });
    }
  }, [isEdit, editData]);

  /* ================= VALIDATION ================= */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(formData.phoneNumber.replace(/\D/g, ""))) {
      newErrors.phoneNumber = "Phone number must be 10 digits";
    }

    if (!formData.membershipType) {
      newErrors.membershipType = "Membership type is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= HANDLERS ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* ================= HEADER ================= */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white">
                <Crown size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isEdit ? "Edit Member" : "Add New Member"}
                </h2>
                <p className="text-sm text-gray-600">
                  {isEdit
                    ? "Update member information"
                    : "Fill in the new member details below"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              disabled={isLoading}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* ================= FORM ================= */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border ${
                errors.name ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter member full name"
              disabled={isLoading}
            />
            {errors.name && (
              <p className="mt-2 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 border ${
                errors.email ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter email address"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="mt-2 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className={`w-full px-4 py-3 border ${
                errors.phoneNumber ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter 10-digit phone number"
              disabled={isLoading}
            />
            {errors.phoneNumber && (
              <p className="mt-2 text-sm text-red-600">{errors.phoneNumber}</p>
            )}
          </div>

          {/* Membership Type */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Membership Type *
            </label>
            <select
              name="membershipType"
              value={formData.membershipType}
              onChange={handleChange}
              className={`w-full px-4 py-3 border ${
                errors.membershipType ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              disabled={isLoading}
            >
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Gold">Gold</option>
            </select>
            {errors.membershipType && (
              <p className="mt-2 text-sm text-red-600">
                {errors.membershipType}
              </p>
            )}
          </div> */}
        </form>

        {/* ================= FOOTER ================= */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end space-x-3">
            <Button
              text="Cancel"
              onSubmit={() => setShowForm(false)}
              style="px-5 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg"
              disabled={isLoading}
            />
            <Button
              text={
                isLoading
                  ? isEdit
                    ? "Updating..."
                    : "Creating..."
                  : isEdit
                  ? "Update Member"
                  : "Create Member"
              }
              onSubmit={handleSubmit}
              style="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg hover:shadow"
              disabled={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberInput;
