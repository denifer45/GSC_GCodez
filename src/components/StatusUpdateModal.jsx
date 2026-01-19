import React from "react";
import { X, Check, Clock, TrendingUp, CheckCircle } from "lucide-react";

const StatusUpdateModal = ({
    contact,
    statusOptions,
    onStatusChange,
    onClose,
    isUpdating,
}) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-gray-900">
                            Update Status
                        </h3>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                            disabled={isUpdating}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Contact Info */}
                    <div className="mb-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                                {contact.name?.charAt(0)?.toUpperCase() || "C"}
                            </div>
                            <div>
                                <h4 className="font-medium text-gray-900">{contact.name}</h4>
                                <p className="text-sm text-gray-600">{contact.email}</p>
                            </div>
                        </div>
                        <div className="mt-2">
                            <span className="text-sm text-gray-500">Current Status:</span>
                            <div className="mt-1">
                                <StatusBadge status={contact.status} />
                            </div>
                        </div>
                    </div>

                    {/* Status Options */}
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">
                            Select new status:
                        </p>
                        {statusOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => onStatusChange(option.value)}
                                disabled={isUpdating}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${contact.status === option.value
                                    ? "bg-pink-50 border-2 border-pink-200"
                                    : "bg-gray-50 hover:bg-gray-100 border-2 border-transparent"
                                    } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
                            >
                                <div
                                    className={`p-2 rounded-lg ${contact.status === option.value
                                        ? "bg-pink-100 text-pink-600"
                                        : "bg-white text-gray-600"
                                        }`}
                                >
                                    {option.icon}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">{option.label}</p>
                                    {contact.status === option.value && (
                                        <p className="text-xs text-pink-600 mt-1">
                                            Currently selected
                                        </p>
                                    )}
                                </div>
                                {contact.status === option.value && (
                                    <Check size={18} className="text-pink-600" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Cancel Button */}
                    <div className="mt-8">
                        <button
                            onClick={onClose}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
                            disabled={isUpdating}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// StatusBadge Component (copied from main file with all required imports)
const StatusBadge = ({ status }) => {
    const getStatusConfig = (status) => {
        switch (status) {
            case "new":
                return {
                    color: "bg-pink-100 text-pink-800 border border-pink-200",
                    icon: <Clock size={12} className="text-pink-600" />,
                };
            case "replied":
                return {
                    color: "bg-green-100 text-green-800 border border-green-200",
                    icon: <Check size={12} className="text-green-600" />,
                };
            case "mark as lead":
                return {
                    color: "bg-purple-100 text-purple-800 border border-purple-200",
                    icon: <TrendingUp size={12} className="text-purple-600" />,
                };
            case "completed":
                return {
                    color: "bg-gray-100 text-gray-800 border border-gray-200",
                    icon: <CheckCircle size={12} className="text-gray-600" />,
                };
            default:
                return {
                    color: "bg-gray-100 text-gray-800 border border-gray-200",
                    icon: null,
                };
        }
    };

    const config = getStatusConfig(status);
    const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);

    return (
        <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}
        >
            {config.icon}
            {displayStatus}
        </div>
    );
};

export default StatusUpdateModal;