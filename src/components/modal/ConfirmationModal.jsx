"use client";
import React from "react";
import { ImWarning } from "react-icons/im";

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  type = "warning", // 'warning', 'danger', 'info', 'success'
  children,
}) => {
  if (!isOpen) return null;

  // Icon and color configuration based on type
  const getIconConfig = () => {
    switch (type) {
      case "danger":
        return {
          icon: <ImWarning className="text-red-500" size={48} />,
          confirmButtonClass: "bg-red-600 hover:bg-red-700 focus:ring-red-500",
        };
      case "warning":
        return {
          icon: <ImWarning className="text-yellow-500" size={48} />,
          confirmButtonClass:
            "bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500",
        };
      case "info":
        return {
          icon: <ImWarning className="text-blue-500" size={48} />,
          confirmButtonClass:
            "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
        };
      case "success":
        return {
          icon: <ImWarning className="text-green-500" size={48} />,
          confirmButtonClass:
            "bg-green-600 hover:bg-green-700 focus:ring-green-500",
        };
      default:
        return {
          icon: <ImWarning className="text-yellow-500" size={48} />,
          confirmButtonClass:
            "bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500",
        };
    }
  };

  const { icon, confirmButtonClass } = getIconConfig();

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (!isLoading) {
      onConfirm();
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 backdrop-blur  flex items-center justify-center p-4 z-[5010]"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-auto transform transition-all">
        {/* Header */}
        <div className="flex flex-col items-center text-center p-6 border-b border-gray-200">
          <div className="mb-4">{icon}</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600 text-md leading-relaxed">{message}</p>
        </div>

        {/* Custom Content */}
        {children && (
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            {children}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 p-6">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-1 px-4 py-2 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${confirmButtonClass}`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
