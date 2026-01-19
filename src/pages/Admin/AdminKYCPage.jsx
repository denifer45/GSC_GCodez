import React, { useState, useMemo, useCallback } from "react";
import EnhancedDynamicTable from "../../components/tables/EnhancedDynamicTable";
import FilterBar from "../../components/FilterBar";
import PopupModel from "../../components/modal/PopupModel";
import Clipboard from "../../components/ui/Clipboard";
import { IMG_PREFIX } from "../../config";
import {
    Calendar,
    User,
    Phone,
    Eye,
    FileText,
    Edit,
    Mail,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
} from "lucide-react";

import { useGetAllKyc, useUpdateStatus } from "../../hooks/mutations/useKYC";

// Document card component - Moved outside to prevent re-creation
const DocumentCard = React.memo(({
    title,
    documentType,
    document,
    currentStatus,
    isRejected,
    pendingComments,
    handleStatusChange,
    handleCommentChange,
    getStatusBadge
}) => {
    const hasUrl = document?.url;

    return (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{title}</h4>
                {getStatusBadge(currentStatus)}
            </div>

            {hasUrl ? (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <a
                            href={`${IMG_PREFIX}${document.url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:text-blue-700 underline truncate flex-1 mr-2"
                        >
                            View
                        </a>

                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Update Status
                        </label>
                        <select
                            value={currentStatus}
                            onChange={(e) =>
                                handleStatusChange(documentType, e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>

                    {isRejected && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Rejection Comment <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={pendingComments[documentType] || ""}
                                onChange={(e) =>
                                    handleCommentChange(documentType, e.target.value)
                                }
                                placeholder="Enter reason for rejection..."
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                required
                            />
                        </div>
                    )}

                    {document.comment && document.status === "Rejected" && (
                        <div className="p-3 bg-red-50 rounded border border-red-200">
                            <p className="text-xs font-medium text-red-700 mb-1">
                                Previous Comment:
                            </p>
                            <p className="text-sm text-red-600">{document.comment}</p>
                        </div>
                    )}
                </div>
            ) : (
                <p className="text-sm text-gray-500 italic">Not submitted</p>
            )}
        </div>
    );
});

const AdminKYCPage = () => {
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedKYC, setSelectedKYC] = useState(null);
    const [filters, setFilters] = useState({
        dateRange: null,
        quickDate: "",
        status: "",
    });
    const [searchTerm, setSearchTerm] = useState("");

    // Track pending changes for each document
    const [pendingChanges, setPendingChanges] = useState({});
    const [pendingComments, setPendingComments] = useState({});

    // Get KYC data from API
    const { data: kycResponse, isLoading, isError } = useGetAllKyc();

    // Get userId from selectedKYC
    const userId = selectedKYC?.userId?._id || selectedKYC?.userId;

    const { mutate: updateStatus, isPending: isUpdating } = useUpdateStatus(userId);

    // Extract KYC array from response
    const allKYC = kycResponse?.data || [];

    // Helper function to get overall status
    const getOverallStatus = useCallback((kyc) => {
        const documents = ["document", "photo", "aadhar", "pan", "degree"];
        const statuses = documents
            .map((doc) => kyc[doc]?.status)
            .filter((status) => status);

        if (statuses.some((s) => s === "Rejected")) return "Rejected";
        if (statuses.every((s) => s === "Approved")) return "Approved";
        if (statuses.some((s) => s === "Processing")) return "Processing";
        return "Pending";
    }, []);

    // Filter and transform data
    const kycData = useMemo(() => {
        let filtered = [...allKYC];

        // Apply search filter
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(
                (kyc) =>
                    kyc.userId?.name?.toLowerCase().includes(term) ||
                    kyc.userId?.email?.toLowerCase().includes(term) ||
                    kyc.userId?.phoneNumber?.includes(term) ||
                    kyc._id?.toLowerCase().includes(term)
            );
        }

        // Apply status filter
        if (filters.status) {
            filtered = filtered.filter(
                (kyc) => getOverallStatus(kyc) === filters.status
            );
        }

        // Apply date range filter
        if (
            filters.dateRange &&
            filters.dateRange.startDate &&
            filters.dateRange.endDate
        ) {
            const startDate = new Date(filters.dateRange.startDate);
            const endDate = new Date(filters.dateRange.endDate);
            endDate.setHours(23, 59, 59, 999);

            filtered = filtered.filter((kyc) => {
                const kycDate = new Date(kyc.createdAt);
                return kycDate >= startDate && kycDate <= endDate;
            });
        }

        // Apply quick date filter
        if (filters.quickDate) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (filters.quickDate === "today") {
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                filtered = filtered.filter((kyc) => {
                    const kycDate = new Date(kyc.createdAt);
                    return kycDate >= today && kycDate < tomorrow;
                });
            } else if (filters.quickDate === "yesterday") {
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                filtered = filtered.filter((kyc) => {
                    const kycDate = new Date(kyc.createdAt);
                    return kycDate >= yesterday && kycDate < today;
                });
            } else if (filters.quickDate === "thisMonth") {
                const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                lastDay.setHours(23, 59, 59, 999);

                filtered = filtered.filter((kyc) => {
                    const kycDate = new Date(kyc.createdAt);
                    return kycDate >= firstDay && kycDate <= lastDay;
                });
            } else if (filters.quickDate === "lastMonth") {
                const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                const lastDay = new Date(today.getFullYear(), today.getMonth(), 0);
                lastDay.setHours(23, 59, 59, 999);

                filtered = filtered.filter((kyc) => {
                    const kycDate = new Date(kyc.createdAt);
                    return kycDate >= firstDay && kycDate <= lastDay;
                });
            } else if (filters.quickDate === "last7Days") {
                const last7Days = new Date(today);
                last7Days.setDate(last7Days.getDate() - 7);
                filtered = filtered.filter((kyc) => {
                    const kycDate = new Date(kyc.createdAt);
                    return kycDate >= last7Days && kycDate <= today;
                });
            } else if (filters.quickDate === "last30Days") {
                const last30Days = new Date(today);
                last30Days.setDate(last30Days.getDate() - 30);
                filtered = filtered.filter((kyc) => {
                    const kycDate = new Date(kyc.createdAt);
                    return kycDate >= last30Days && kycDate <= today;
                });
            }
        }

        // Transform data for table
        return filtered.map((kyc, index) => ({
            id: kyc._id,
            serialNo: index + 1,
            userName: kyc.userId?.name || "N/A",
            userEmail: kyc.userId?.email || "N/A",
            phoneNumber: kyc.userId?.phoneNumber || "N/A",
            overallStatus: getOverallStatus(kyc),
            submittedDate: kyc.createdAt,
            updatedDate: kyc.updatedAt,
            originalData: kyc,
        }));
    }, [allKYC, filters, searchTerm, getOverallStatus]);

    // Filter options
    const filterOptions = useMemo(() => {
        const quickDateOptions = [
            { value: "today", label: "Today" },
            { value: "yesterday", label: "Yesterday" },
            { value: "last7Days", label: "Last 7 Days" },
            { value: "last30Days", label: "Last 30 Days" },
            { value: "thisMonth", label: "This Month" },
            { value: "lastMonth", label: "Last Month" },
        ];

        const statusOptions = [
            { value: "Pending", label: "Pending" },
            { value: "Processing", label: "Processing" },
            { value: "Approved", label: "Approved" },
            { value: "Rejected", label: "Rejected" },
        ];

        return {
            quickDate: quickDateOptions,
            status: statusOptions,
        };
    }, []);

    // Event handlers with useCallback to prevent re-creation
    const handleView = useCallback((row) => {
        setSelectedKYC(row.originalData || row);
        setShowViewModal(true);
        setPendingChanges({});
        setPendingComments({});
    }, []);

    const handleStatusChange = useCallback((documentType, newStatus) => {
        setPendingChanges((prev) => ({
            ...prev,
            [documentType]: newStatus,
        }));

        if (newStatus !== "Rejected") {
            setPendingComments((prev) => {
                const updated = { ...prev };
                delete updated[documentType];
                return updated;
            });
        }
    }, []);

    const handleCommentChange = useCallback((documentType, value) => {
        setPendingComments((prev) => ({
            ...prev,
            [documentType]: value,
        }));
    }, []);

    const handleUpdateStatus = useCallback(() => {
        const rejectedDocs = Object.entries(pendingChanges).filter(
            ([_, status]) => status === "Rejected"
        );

        for (const [docType, _] of rejectedDocs) {
            if (!pendingComments[docType]?.trim()) {
                alert(`Please provide a comment for rejected ${docType}`);
                return;
            }
        }

        if (Object.keys(pendingChanges).length === 0) {
            alert("No changes to update");
            return;
        }

        Object.entries(pendingChanges).forEach(([documentType, status]) => {
            updateStatus(
                {
                    documentType,
                    status,
                    comment: pendingComments[documentType] || "",
                },
                {
                    onSuccess: () => {
                        console.log(`${documentType} updated successfully`);
                    },
                    onError: (error) => {
                        console.error(`Failed to update ${documentType}:`, error);
                        alert(`Failed to update ${documentType}. Please try again.`);
                    },
                }
            );
        });

        setTimeout(() => {
            setShowViewModal(false);
            setPendingChanges({});
            setPendingComments({});
        }, 500);
    }, [pendingChanges, pendingComments, updateStatus]);

    const handleCancel = useCallback(() => {
        setShowViewModal(false);
        setPendingChanges({});
        setPendingComments({});
    }, []);

    const handleFilterChange = useCallback((newFilters) => {
        setFilters((prev) => ({
            ...prev,
            ...newFilters,
        }));
    }, []);

    const handleClearFilters = useCallback(() => {
        setFilters({
            dateRange: null,
            quickDate: "",
            status: "",
        });
        setSearchTerm("");
    }, []);

    const handleExport = useCallback((data) => {
        const exportData = data.map((kyc) => ({
            "S.No": kyc.serialNo,
            "User Name": kyc.userName,
            Email: kyc.userEmail,
            Phone: kyc.phoneNumber,
            Status: kyc.overallStatus,
            "Submitted Date": new Date(kyc.submittedDate).toLocaleDateString("en-IN"),
            "Last Updated": new Date(kyc.updatedDate).toLocaleDateString("en-IN"),
        }));

        const headers = Object.keys(exportData[0]);
        const csvContent = [
            headers.join(","),
            ...exportData.map((row) =>
                headers.map((header) => `"${row[header]}"`).join(",")
            ),
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `kyc_records_${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, []);

    // Status badge helper with useCallback
    const getStatusBadge = useCallback((status) => {
        const statusConfig = {
            Pending: {
                bg: "bg-yellow-100",
                text: "text-yellow-700",
                icon: Clock,
            },
            Processing: {
                bg: "bg-blue-100",
                text: "text-blue-700",
                icon: AlertCircle,
            },
            Approved: {
                bg: "bg-green-100",
                text: "text-green-700",
                icon: CheckCircle,
            },
            Rejected: {
                bg: "bg-red-100",
                text: "text-red-700",
                icon: XCircle,
            },
        };

        const config = statusConfig[status] || statusConfig.Pending;
        const Icon = config.icon;

        return (
            <span
                className={`px-2 py-1 text-xs font-medium w-fit rounded-full ${config.bg} ${config.text} flex items-center gap-1`}
            >
                <Icon size={14} />
                {status}
            </span>
        );
    }, []);

    // Check if there are any pending changes
    const hasChanges = Object.keys(pendingChanges).length > 0;

    // Define columns
    const columns = useMemo(() => [
        {
            key: "serialNo",
            header: "S.No",
            sortable: false,
            width: 80,
            render: (value) => (
                <div className="text-center font-medium text-gray-700">{value}</div>
            ),
        },
        {
            key: "userName",
            header: "User Name",
            sortable: true,
            width: 180,
            render: (value, row) => (
                <div className="flex items-center justify-between group">
                    <div className="min-w-0">
                        <div className="font-medium text-gray-900 truncate">{value}</div>
                        <div className="text-xs text-gray-500 truncate">
                            {row.userEmail}
                        </div>
                    </div>
                    <Clipboard value={value} />
                </div>
            ),
        },
        {
            key: "phoneNumber",
            header: "Phone Number",
            sortable: true,
            width: 160,
            render: (value) => (
                <div className="flex items-center justify-between group">
                    <div className="flex items-center flex-1 min-w-0">
                        <Phone size={16} className="mr-2 text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-900 truncate">{value}</span>
                    </div>
                    <Clipboard value={value} />
                </div>
            ),
        },
        {
            key: "overallStatus",
            header: "Status",
            sortable: true,
            width: 140,
            render: (value) => getStatusBadge(value),
        },
        {
            key: "submittedDate",
            header: "Submitted Date",
            sortable: true,
            width: 200,
            render: (value) => (
                <div className="flex items-center">
                    <Calendar size={16} className="mr-2 text-gray-400 flex-shrink-0" />
                    <div className="flex flex-col">
                        <span className="text-sm text-gray-900">
                            {new Date(value).toLocaleDateString("en-IN")}
                        </span>
                        <span className="text-xs text-gray-500">
                            {new Date(value).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>
                    </div>
                </div>
            ),
        },
    ], [getStatusBadge]);

    return (
        <div className="">
            {/* View Modal */}
            {showViewModal && selectedKYC && (
                <PopupModel
                    isOpen={showViewModal}
                    setIsOpen={setShowViewModal}
                    popupFor="KYC Details"
                    small={false}
                >
                    <div className="flex flex-col h-full max-h-[85vh]">
                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* User Header */}
                            <div className="flex items-center justify-between pb-4 border-b">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {selectedKYC.userId?.name || "N/A"}
                                    </h3>
                                    <p className="text-gray-600 mt-1">
                                        {selectedKYC.userId?.email || "N/A"}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Phone: {selectedKYC.userId?.phoneNumber || "N/A"}
                                    </p>
                                </div>
                                {getStatusBadge(getOverallStatus(selectedKYC))}
                            </div>

                            {/* Documents Grid */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-900">
                                    KYC Documents
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <DocumentCard
                                        title="Agreement Document"
                                        documentType="document"
                                        document={selectedKYC.document}
                                        currentStatus={pendingChanges["document"] || selectedKYC.document?.status || "Pending"}
                                        isRejected={(pendingChanges["document"] || selectedKYC.document?.status || "Pending") === "Rejected"}
                                        pendingComments={pendingComments}
                                        handleStatusChange={handleStatusChange}
                                        handleCommentChange={handleCommentChange}
                                        getStatusBadge={getStatusBadge}
                                    />
                                    <DocumentCard
                                        title="Photo"
                                        documentType="photo"
                                        document={selectedKYC.photo}
                                        currentStatus={pendingChanges["photo"] || selectedKYC.photo?.status || "Pending"}
                                        isRejected={(pendingChanges["photo"] || selectedKYC.photo?.status || "Pending") === "Rejected"}
                                        pendingComments={pendingComments}
                                        handleStatusChange={handleStatusChange}
                                        handleCommentChange={handleCommentChange}
                                        getStatusBadge={getStatusBadge}
                                    />
                                    <DocumentCard
                                        title="Aadhar Card"
                                        documentType="aadhar"
                                        document={selectedKYC.aadhar}
                                        currentStatus={pendingChanges["aadhar"] || selectedKYC.aadhar?.status || "Pending"}
                                        isRejected={(pendingChanges["aadhar"] || selectedKYC.aadhar?.status || "Pending") === "Rejected"}
                                        pendingComments={pendingComments}
                                        handleStatusChange={handleStatusChange}
                                        handleCommentChange={handleCommentChange}
                                        getStatusBadge={getStatusBadge}
                                    />
                                    <DocumentCard
                                        title="PAN Card"
                                        documentType="pan"
                                        document={selectedKYC.pan}
                                        currentStatus={pendingChanges["pan"] || selectedKYC.pan?.status || "Pending"}
                                        isRejected={(pendingChanges["pan"] || selectedKYC.pan?.status || "Pending") === "Rejected"}
                                        pendingComments={pendingComments}
                                        handleStatusChange={handleStatusChange}
                                        handleCommentChange={handleCommentChange}
                                        getStatusBadge={getStatusBadge}
                                    />
                                    <DocumentCard
                                        title="Degree Certificate"
                                        documentType="degree"
                                        document={selectedKYC.degree}
                                        currentStatus={pendingChanges["degree"] || selectedKYC.degree?.status || "Pending"}
                                        isRejected={(pendingChanges["degree"] || selectedKYC.degree?.status || "Pending") === "Rejected"}
                                        pendingComments={pendingComments}
                                        handleStatusChange={handleStatusChange}
                                        handleCommentChange={handleCommentChange}
                                        getStatusBadge={getStatusBadge}
                                    />
                                </div>
                            </div>

                            {/* Timestamps */}
                            <div className="pt-4 border-t">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500">Submitted At</p>
                                        <p className="font-medium text-gray-900">
                                            {new Date(selectedKYC.createdAt).toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Last Updated</p>
                                        <p className="font-medium text-gray-900">
                                            {new Date(selectedKYC.updatedAt).toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Fixed Footer with Buttons */}
                        <div className="border-t bg-gray-50 px-6 py-4">
                            <div className="flex items-center justify-end gap-3">
                                <button
                                    onClick={handleCancel}
                                    disabled={isUpdating}
                                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateStatus}
                                    disabled={isUpdating || !hasChanges}
                                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isUpdating ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={18} />
                                            Update Status
                                        </>
                                    )}
                                </button>
                            </div>
                            {!hasChanges && (
                                <p className="text-xs text-gray-500 text-right mt-2">
                                    Make changes to enable update button
                                </p>
                            )}
                        </div>
                    </div>
                </PopupModel>
            )}

            {/* Main Content */}
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                            Membership Management
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Total Records: {kycData.length}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <FilterBar
                            onSearchChange={setSearchTerm}
                            onFilterChange={handleFilterChange}
                            onClearFilters={handleClearFilters}
                            filterOptions={filterOptions}
                            activeFilters={filters}
                            searchPlaceholder="Search by name, email, phone..."
                            showDateRange={true}
                            showQuickDate={true}
                        />
                    </div>
                </div>

                {/* Enhanced Dynamic Table */}
                <EnhancedDynamicTable
                    data={kycData}
                    columns={columns}
                    showHeader={true}
                    enablePagination={true}
                    itemsPerPageOptions={[10, 25, 50]}
                    defaultItemsPerPage={10}
                    showExport={true}
                    onExport={handleExport}
                    emptyStateMessage="No KYC records found"
                    emptyStateSubMessage="Try adjusting your filters or check back later"
                    isLoading={isLoading}
                    compact={false}
                    columnResizable={true}
                    showRowNumbers={false}
                    extraActions={[
                        {
                            label: "Edit KYC",
                            icon: Edit,
                            onClick: handleView,
                            variant: "secondary",
                        },
                    ]}
                />
            </div>
        </div>
    );
};

export default AdminKYCPage;