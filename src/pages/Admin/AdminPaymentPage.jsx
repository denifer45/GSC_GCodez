// src/pages/admin/Payment.jsx
import React, { useState, useMemo, useCallback } from "react";
import EnhancedDynamicTable from "../../components/tables/EnhancedDynamicTable";
import FilterBar from "../../components/FilterBar";
import PopupModel from "../../components/modal/PopupModel";
import Clipboard from "../../components/ui/Clipboard";
import { LiaFileInvoiceSolid } from "react-icons/lia";
import {
  DollarSign,
  Calendar,
  User,
  Phone,
  Download,
  Eye,
  FileText,
} from "lucide-react";
import { useGetALlPayments } from "../../hooks/mutations/usePayment";

const AdminPaymentPage = () => {
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [filters, setFilters] = useState({
    type: [],
    dateRange: null,
    quickDate: "",
  });
  const [searchTerm, setSearchTerm] = useState("");

  // Get payments data from API
  const { data: paymentsResponse, isLoading, isError } = useGetALlPayments();

  // Extract payments array from response
  const allPayments = paymentsResponse?.data || [];

  // Memoized filter options
  const filterOptions = useMemo(() => {
    // Calculate type options (Course/Membership)
    const typeCounts = {
      Course: allPayments.filter((p) => p.paidFor === "Course").length,
      Membership: allPayments.filter((p) => p.paidFor === "Membership").length,
    };

    const typeOptions = [
      { value: "Course", label: "Course", count: typeCounts.Course },
      {
        value: "Membership",
        label: "Membership",
        count: typeCounts.Membership,
      },
    ];

    // Quick date options
    const quickDateOptions = [
      { value: "today", label: "Today" },
      { value: "yesterday", label: "Yesterday" },
      { value: "last7Days", label: "Last 7 Days" },
      { value: "last30Days", label: "Last 30 Days" },
      { value: "thisMonth", label: "This Month" },
      { value: "lastMonth", label: "Last Month" },
    ];

    return {
      type: typeOptions,
      quickDate: quickDateOptions,
    };
  }, [allPayments]);

  // Optimized filter function
  const filterPayments = useCallback((payments, filters, searchTerm) => {
    if (!payments.length) return [];

    const term = searchTerm.toLowerCase().trim();

    return payments.filter((payment) => {
      // Apply search filter
      if (term) {
        const matchesSearch =
          payment.studentName?.toLowerCase().includes(term) ||
          payment.phoneNumber?.includes(term) ||
          payment.razorpayPaymentId?.toLowerCase().includes(term) ||
          payment.razorpayOrderId?.toLowerCase().includes(term) ||
          payment.userId?.toLowerCase().includes(term);

        if (!matchesSearch) return false;
      }

      // Apply type filter (Course/Membership)
      if (filters.type.length > 0) {
        const paymentType = payment.paidFor || "Course";
        if (!filters.type.includes(paymentType)) return false;
      }

      // Apply date range filter
      if (filters.dateRange?.startDate && filters.dateRange?.endDate) {
        const startDate = new Date(filters.dateRange.startDate);
        const endDate = new Date(filters.dateRange.endDate);
        endDate.setHours(23, 59, 59, 999);

        const paymentDate = new Date(payment.enrolledAt);
        if (paymentDate < startDate || paymentDate > endDate) return false;
      }

      // Apply quick date filter
      if (filters.quickDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (filters.quickDate === "today") {
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          const paymentDate = new Date(payment.enrolledAt);
          if (paymentDate < today || paymentDate >= tomorrow) return false;
        } else if (filters.quickDate === "yesterday") {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          const paymentDate = new Date(payment.enrolledAt);
          if (paymentDate < yesterday || paymentDate >= today) return false;
        } else if (filters.quickDate === "thisMonth") {
          const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
          const lastDay = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0
          );
          lastDay.setHours(23, 59, 59, 999);

          const paymentDate = new Date(payment.enrolledAt);
          if (paymentDate < firstDay || paymentDate > lastDay) return false;
        } else if (filters.quickDate === "lastMonth") {
          const firstDay = new Date(
            today.getFullYear(),
            today.getMonth() - 1,
            1
          );
          const lastDay = new Date(today.getFullYear(), today.getMonth(), 0);
          lastDay.setHours(23, 59, 59, 999);

          const paymentDate = new Date(payment.enrolledAt);
          if (paymentDate < firstDay || paymentDate > lastDay) return false;
        } else if (filters.quickDate === "last7Days") {
          const last7Days = new Date(today);
          last7Days.setDate(last7Days.getDate() - 7);

          const paymentDate = new Date(payment.enrolledAt);
          if (paymentDate < last7Days || paymentDate > today) return false;
        } else if (filters.quickDate === "last30Days") {
          const last30Days = new Date(today);
          last30Days.setDate(last30Days.getDate() - 30);

          const paymentDate = new Date(payment.enrolledAt);
          if (paymentDate < last30Days || paymentDate > today) return false;
        }
      }

      return true;
    });
  }, []);

  // Memoized payment data with filtering
  const paymentData = useMemo(() => {
    const filtered = filterPayments(allPayments, filters, searchTerm);

    // Transform data for table
    return filtered.map((payment, index) => ({
      id: payment._id,
      serialNo: index + 1,
      studentName: payment.studentName || "N/A",
      studentId: payment.userId,
      phoneNumber: payment.phoneNumber || "N/A",
      transactionId: payment.razorpayPaymentId,
      orderId: payment.razorpayOrderId,
      amount: payment.amount || 0,
      paymentDate: payment.enrolledAt,
      paidFor: payment.paidFor || "Course",
      courseId: payment.courseId,
      membershipId: payment.membershipId,
      originalData: payment,
      receiptUrl: payment.receiptUrl,
      course: payment.course || {},
    }));
  }, [allPayments, filters, searchTerm, filterPayments]);

  // Optimized event handlers
  const handleView = useCallback((row) => {
    setSelectedPayment(row.originalData || row);
    setShowViewModal(true);
  }, []);

  const handleDownloadInvoice = useCallback((row) => {
    const payment = row.originalData || row;
    console.log("Downloading invoice for:", payment.razorpayPaymentId);
    alert(`Downloading invoice ${payment.razorpayPaymentId}`);
  }, []);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters((prev) => {
      const updated = { ...prev };

      Object.keys(newFilters).forEach((key) => {
        if (key === "dateRange" || key === "quickDate") {
          updated[key] = newFilters[key];
        } else if (Array.isArray(newFilters[key])) {
          updated[key] = newFilters[key];
        } else {
          updated[key] = [];
        }
      });

      return updated;
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      type: [],
      dateRange: null,
      quickDate: "",
    });
    setSearchTerm("");
  }, []);

  const handleExport = useCallback((data) => {
    const exportData = data.map((payment) => ({
      "S.No": payment.serialNo,
      Name: payment.studentName,
      "User ID": payment.studentId,
      Phone: payment.phoneNumber,
      "Payment ID": payment.transactionId,
      "Order ID": payment.orderId,
      "Paid For": payment.paidFor,
      Amount: `₹${payment.amount}`,
      "Payment Date": new Date(payment.paymentDate).toLocaleDateString("en-IN"),
      "Payment Time": new Date(payment.paymentDate).toLocaleTimeString("en-IN"),
    }));

    const headers = Object.keys(exportData[0]);
    const csvContent = [
      headers.join(","),
      ...exportData.map((row) =>
        headers.map((header) => `"${row[header] || ""}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `payments_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  // Define columns with useMemo
  const columns = useMemo(
    () => [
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
        key: "studentName",
        header: "Name",
        sortable: true,
        width: 180,
        render: (value, row) => (
          <div className="flex items-center justify-between group">
            <div className="min-w-0">
              <div className="font-medium text-gray-900 truncate">{value}</div>
              <div className="text-xs text-gray-500 truncate">
                ID: {row.studentId || "N/A"}
              </div>
            </div>
            <Clipboard value={value} />
          </div>
        ),
      },
      {
        key: "phoneNumber",
        header: "Phone",
        sortable: true,
        width: 140,
        render: (value) => (
          <div className="flex items-center justify-between group">
            <div className="flex items-center flex-1 min-w-0">
              <span className="text-sm text-gray-900 truncate">{value}</span>
            </div>
            <Clipboard value={value} />
          </div>
        ),
      },
      {
        key: "transactionId",
        header: "Payment ID",
        sortable: true,
        width: 200,
        render: (value) => (
          <div className="flex items-center justify-between group">
            <span className="text-sm text-gray-700 truncate font-mono">
              {value}
            </span>
            <Clipboard value={value} />
          </div>
        ),
      },
      {
        key: "paidFor",
        header: "Type",
        sortable: true,
        width: 120,
        render: (value) => (
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              value === "Course"
                ? "bg-blue-100 text-blue-700"
                : "bg-purple-100 text-purple-700"
            }`}
          >
            {value}
          </span>
        ),
      },
      {
        key: "amount",
        header: "Amount",
        sortable: true,
        width: 120,
        render: (value) => (
          <div className="flex items-center">
            <span className="font-medium text-gray-900">
              ₹{value?.toLocaleString() || "0"}
            </span>
          </div>
        ),
      },
      {
        key: "receiptUrl",
        header: "Receipt",
        sortable: false,
        width: 120,
        render: (value) =>
          value ? (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center text-pink-600 hover:text-purple-600 gap-2"
              title="View Invoice"
            >
              <LiaFileInvoiceSolid size={22} />
            </a>
          ) : (
            <span className="text-gray-400">N/A</span>
          ),
      },
      {
        key: "paymentDate",
        header: "Paid At",
        sortable: true,
        width: 180,
        render: (value) => (
          <div className="flex items-center">
            <div className="flex flex-col">
              <span className="text-sm text-gray-900">
                {value ? new Date(value).toLocaleDateString("en-IN") : "N/A"}
              </span>
              <span className="text-xs text-gray-500">
                {value
                  ? new Date(value).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </span>
            </div>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="">
      {/* View Modal */}
      {showViewModal && selectedPayment && (
        <PopupModel
          isOpen={showViewModal}
          setIsOpen={setShowViewModal}
          popupFor="Payment Details"
          small={false}
        >
          <div className="p-6 space-y-6">
            {/* Payment Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Payment Details
                </h3>
                <p className="text-gray-600 mt-1 font-mono text-sm">
                  {selectedPayment.razorpayPaymentId}
                </p>
              </div>
              <span
                className={`px-3 py-1 text-sm font-medium rounded-full ${
                  selectedPayment.paidFor === "Course"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-purple-100 text-purple-700"
                }`}
              >
                {selectedPayment.paidFor || "Course"}
              </span>
            </div>

            {/* Payment Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <User className="text-blue-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Name
                        </p>
                        <p className="text-gray-900 font-medium">
                          {selectedPayment.studentName || "N/A"}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedPayment.studentName} />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <User className="text-blue-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          User ID
                        </p>
                        <p className="text-gray-900 font-medium font-mono text-sm">
                          {selectedPayment.userId}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedPayment.userId} />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Phone className="text-blue-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Phone
                        </p>
                        <p className="text-gray-900 font-medium">
                          {selectedPayment.phoneNumber || "N/A"}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedPayment.phoneNumber} />
                  </div>
                </div>

                {selectedPayment.course && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Course
                        </p>
                        <p className="text-gray-900 font-medium">
                          {selectedPayment.course.title || "N/A"}
                        </p>
                        <p className="text-sm text-gray-600">
                          ID: {selectedPayment.course._id}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="text-blue-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Payment ID
                        </p>
                        <p className="text-gray-900 font-medium font-mono text-sm">
                          {selectedPayment.razorpayPaymentId}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedPayment.razorpayPaymentId} />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="text-blue-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Order ID
                        </p>
                        <p className="text-gray-900 font-medium font-mono text-sm">
                          {selectedPayment.razorpayOrderId}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedPayment.razorpayOrderId} />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="text-blue-500" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Amount
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        ₹{selectedPayment.amount?.toLocaleString() || "0"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-blue-500" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Paid At
                      </p>
                      <p className="text-gray-900 font-medium">
                        {selectedPayment.enrolledAt
                          ? new Date(
                              selectedPayment.enrolledAt
                            ).toLocaleDateString("en-IN")
                          : "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        {selectedPayment.enrolledAt
                          ? new Date(
                              selectedPayment.enrolledAt
                            ).toLocaleTimeString("en-IN")
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                onClick={() =>
                  handleDownloadInvoice({ originalData: selectedPayment })
                }
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Download size={18} className="mr-2" />
                Download Invoice
              </button>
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
              Payment Management
            </h1>
            <p className="text-gray-600 mt-1">
              Total Payments: {paymentData.length}
              {paymentData.length !== allPayments.length &&
                ` (filtered from ${allPayments.length})`}
            </p>
           
          </div>

          <div className="flex items-center gap-3">
            {/* Filter Bar */}
            <FilterBar
              onSearchChange={setSearchTerm}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
              filterOptions={filterOptions}
              activeFilters={filters}
              searchPlaceholder="Search by name, phone, payment ID..."
            />
          </div>
        </div>

        {/* Enhanced Dynamic Table */}
        <EnhancedDynamicTable
          data={paymentData}
          columns={columns}
          onView={handleView}
          onDelete={handleDownloadInvoice}
          showHeader={true}
          enablePagination={true}
          itemsPerPageOptions={[10, 25, 50]}
          defaultItemsPerPage={10}
          showExport={true}
          onExport={handleExport}
          emptyStateMessage="No payments found"
          emptyStateSubMessage="Try adjusting your filters or check back later"
          isLoading={isLoading}
          compact={false}
          columnResizable={true}
          showRowNumbers={false}
          customActions={[
            {
              label: "View Details",
              icon: Eye,
              onClick: handleView,
              variant: "secondary",
            },
            {
              label: "Download Invoice",
              icon: Download,
              onClick: handleDownloadInvoice,
              variant: "secondary",
            },
          ]}
        />
      </div>
    </div>
  );
};

export default AdminPaymentPage;
