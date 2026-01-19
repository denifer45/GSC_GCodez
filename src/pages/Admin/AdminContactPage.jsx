import React, { useState, useMemo, useCallback } from "react";
import EnhancedDynamicTable from "../../components/tables/EnhancedDynamicTable";
import FilterBar from "../../components/FilterBar";
import ConfirmationModal from "../../components/modal/ConfirmationModal";
import PopupModel from "../../components/modal/PopupModel";
import Clipboard from "../../components/ui/Clipboard";
import { useAuthStore } from "../../stores/authStore";
import {
  UseGetAllContactMessages,
  UseUpdateContactStatus,
  UseDeleteContactMessage,
} from "../../hooks/mutations/UseContact";
import {
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  Check,
  ChevronDown,
} from "lucide-react";

const AdminContactPage = () => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [filters, setFilters] = useState({
    status: [],
    dateRange: null,
  });
  const [searchTerm, setSearchTerm] = useState("");

  // Get user from auth store
  const { user } = useAuthStore();

  // API hooks
  const { data: contactsData = {}, isLoading: contactsLoading } =
    UseGetAllContactMessages();
  const updateContactMutation = UseUpdateContactStatus();
  const deleteContactMutation = UseDeleteContactMessage();

  // Extract data
  const apiContacts = contactsData?.data || [];

  // Status options
  const statusOptions = useMemo(
    () => [
      { value: "new", label: "New", icon: <Clock size={16} />, color: "pink" },
      {
        value: "replied",
        label: "Replied",
        icon: <Check size={16} />,
        color: "green",
      },
      {
        value: "mark as lead",
        label: "Lead",
        icon: <TrendingUp size={16} />,
        color: "purple",
      },
      {
        value: "completed",
        label: "Completed",
        icon: <CheckCircle size={16} />,
        color: "gray",
      },
    ],
    []
  );

  // Filter and transform data
  const contactData = useMemo(() => {
    let filtered = apiContacts;

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (contact) =>
          contact.name?.toLowerCase().includes(term) ||
          contact.email?.toLowerCase().includes(term) ||
          contact.phoneNumber?.includes(term) ||
          contact.message?.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    if (filters.status && filters.status.length > 0) {
      filtered = filtered.filter((contact) =>
        filters.status.includes(contact.status)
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

      filtered = filtered.filter((contact) => {
        const contactDate = new Date(contact.createdAt);
        return contactDate >= startDate && contactDate <= endDate;
      });
    }

    // Sort by latest first
    filtered = filtered.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Transform data for table
    return filtered.map((contact) => ({
      id: contact._id,
      name: contact.name,
      email: contact.email,
      phoneNumber: contact.phoneNumber,
      message: contact.message,
      status: contact.status,
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
      _id: contact._id,
      originalData: contact,
    }));
  }, [apiContacts, filters, searchTerm]);

  // Filter options for FilterBar
  const filterOptions = useMemo(() => {
    const statusOptions = [
      {
        value: "new",
        label: "New",
        count: apiContacts.filter((c) => c.status === "new").length,
      },
      {
        value: "replied",
        label: "Replied",
        count: apiContacts.filter((c) => c.status === "replied").length,
      },
      {
        value: "mark as lead",
        label: "Lead",
        count: apiContacts.filter((c) => c.status === "mark as lead").length,
      },
      {
        value: "completed",
        label: "Completed",
        count: apiContacts.filter((c) => c.status === "completed").length,
      },
    ];

    return {
      status: statusOptions,
    };
  }, [apiContacts]);

  // Event handlers
  const handleView = useCallback((row) => {
    setSelectedContact(row.originalData || row);
    setShowViewModal(true);
  }, []);

  const handleDelete = useCallback((row) => {
    setSelectedContact(row.originalData || row);
    setShowDeleteModal(true);
  }, []);

  const handleStatusChange = useCallback(
    (contactId, newStatus) => {
      updateContactMutation.mutate({
        id: contactId,
        status: newStatus,
      });
    },
    [updateContactMutation]
  );

  const handleConfirmDelete = useCallback(() => {
    if (selectedContact) {
      deleteContactMutation.mutate(selectedContact._id);
      setShowDeleteModal(false);
    }
  }, [selectedContact, deleteContactMutation]);

  // Filter handlers
  const handleFilterChange = useCallback((newFilters) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
    }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      status: [],
      dateRange: null,
    });
    setSearchTerm("");
  }, []);

  // Export handler
  const handleExport = useCallback((data, format) => {
    if (format === "csv") {
      try {
        const headers = ["Name", "Email", "Phone", "Message", "Status", "Date"];
        const csvContent = [
          headers.join(","),
          ...data.map((item) =>
            [
              `"${item.name}"`,
              `"${item.email}"`,
              `"${item.phoneNumber}"`,
              `"${item.message.replace(/"/g, '""')}"`,
              `"${item.status}"`,
              `"${new Date(item.createdAt).toLocaleDateString()}"`,
            ].join(",")
          ),
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `contacts_${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Export failed:", error);
      }
    }
  }, []);

  // Status Badge Component
  const StatusBadge = ({ status, onClick, showDropdown = false }) => {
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
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
          config.color
        } ${onClick ? "cursor-pointer hover:opacity-90" : ""}`}
      >
        {config.icon}
        {displayStatus}
        {showDropdown && <ChevronDown size={12} className="ml-1" />}
      </button>
    );
  };

  // Status Dropdown Component
  const StatusDropdown = ({ contact, isOpen, onToggle, onSelect }) => {
    if (!isOpen) return null;

    return (
      <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
        <div className="p-2">
          <div className="px-2 py-1.5 mb-1 border-b border-gray-100">
            <p className="text-xs font-medium text-gray-700">Update Status</p>
          </div>

          <div className="space-y-1">
            {statusOptions.map((option) => {
              const isActive = contact.status === option.value;
              const isUpdating =
                updateContactMutation.isPending &&
                updateContactMutation.variables?.id === contact._id &&
                updateContactMutation.variables?.status === option.value;

              return (
                <button
                  key={option.value}
                  onClick={() => onSelect(contact._id, option.value)}
                  disabled={isUpdating}
                  className={`w-full text-left px-3 py-2 text-sm rounded flex items-center gap-2 transition-colors ${
                    isActive
                      ? "bg-pink-50 text-pink-700"
                      : "text-gray-700 hover:bg-gray-50"
                  } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <div
                    className={`p-1 rounded ${
                      isActive ? "bg-pink-100" : "bg-gray-100"
                    }`}
                  >
                    {option.icon}
                  </div>
                  <span className="flex-1">{option.label}</span>
                  {isActive && <Check size={14} className="text-pink-600" />}
                  {isUpdating && (
                    <div className="w-3 h-3 border-2 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Column definitions for table
  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Name",
        sortable: true,
        render: (value, row) => (
          <div className="font-medium text-gray-900">{value}</div>
        ),
        width: 150,
      },
      {
        key: "email",
        header: "Email",
        sortable: true,
        render: (value, row) => <div className="text-gray-700">{value}</div>,
        width: 200,
      },
      {
        key: "phoneNumber",
        header: "Phone",
        sortable: true,
        render: (value, row) => (
          <div className="text-gray-700">{value || "N/A"}</div>
        ),
        width: 120,
      },
      {
        key: "message",
        header: "Message",
        sortable: false,
        render: (value, row) => (
          <div className="max-w-xs truncate text-gray-600" title={value}>
            {value}
          </div>
        ),
        width: 250,
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (value, row) => {
          const [dropdownOpen, setDropdownOpen] = useState(false);

          return (
            <div className="relative">
              <StatusBadge
                status={value}
                onClick={() => setDropdownOpen(!dropdownOpen)}
                showDropdown={true}
              />
              <StatusDropdown
                contact={row.originalData || row}
                isOpen={dropdownOpen}
                onToggle={() => setDropdownOpen(!dropdownOpen)}
                onSelect={handleStatusChange}
              />
            </div>
          );
        },
        width: 150,
      },
      {
        key: "createdAt",
        header: "Date",
        sortable: true,
        render: (value, row) => (
          <div className="text-sm text-gray-500">
            {new Date(value).toLocaleDateString("en-IN")}
          </div>
        ),
        width: 120,
      },
    ],
    [statusOptions, updateContactMutation.isPending]
  );

  return (
    <div className="">
      {/* Modals */}
      {showDeleteModal && (
        <ConfirmationModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleConfirmDelete}
          title="Delete Contact Message"
          message={`Are you sure you want to delete the contact message from "${selectedContact?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          isLoading={deleteContactMutation.isPending}
          type="danger"
        />
      )}

      {/* View Modal */}
      {showViewModal && selectedContact && (
        <PopupModel
          isOpen={showViewModal}
          setIsOpen={setShowViewModal}
          popupFor="Contact Details"
          small={true}
        >
          <div className="max-h-[85vh] overflow-y-auto p-6 space-y-6">
            {/* Contact Header */}
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {selectedContact.name?.charAt(0)?.toUpperCase() || "C"}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {selectedContact.name}
                  </h3>
                  <Clipboard value={selectedContact.name} />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <StatusBadge status={selectedContact.status} />
                  <div className="text-sm text-gray-500">
                    {new Date(selectedContact.createdAt).toLocaleDateString(
                      "en-IN"
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Mail className="text-pink-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Email
                        </p>
                        <p className="text-gray-900 font-medium">
                          {selectedContact.email}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedContact.email} />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Phone className="text-pink-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Phone Number
                        </p>
                        <p className="text-gray-900 font-medium">
                          {selectedContact.phoneNumber}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedContact.phoneNumber} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-pink-500" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Submitted Date
                      </p>
                      <p className="text-gray-900 font-medium">
                        {new Date(selectedContact.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Contact ID
                      </p>
                      <p className="text-gray-900 font-medium font-mono text-sm">
                        {selectedContact._id}
                      </p>
                    </div>
                    <Clipboard value={selectedContact._id} />
                  </div>
                </div>
              </div>
            </div>

            {/* Message Section */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">
                Message
              </h4>
              <div className="p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {selectedContact.message}
                </p>
              </div>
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
              Contact Messages
            </h1>
            <p className="text-gray-600 mt-1">
              Total: {contactData.length} messages
              {contactData.length !== apiContacts.length &&
                ` (filtered from ${apiContacts.length})`}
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
              searchPlaceholder="Search contacts by name, email, phone, or message..."
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Messages</p>
                <p className="text-2xl font-bold text-gray-900">
                  {apiContacts.length}
                </p>
              </div>
              <div className="p-2 bg-pink-50 rounded-lg">
                <MessageSquare className="text-pink-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">New Messages</p>
                <p className="text-2xl font-bold text-gray-900">
                  {apiContacts.filter((c) => c.status === "new").length}
                </p>
              </div>
              <div className="p-2 bg-pink-50 rounded-lg">
                <Clock className="text-pink-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Replied</p>
                <p className="text-2xl font-bold text-gray-900">
                  {apiContacts.filter((c) => c.status === "replied").length}
                </p>
              </div>
              <div className="p-2 bg-pink-50 rounded-lg">
                <Check className="text-pink-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Leads</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    apiContacts.filter((c) => c.status === "mark as lead")
                      .length
                  }
                </p>
              </div>
              <div className="p-2 bg-pink-50 rounded-lg">
                <TrendingUp className="text-pink-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Dynamic Table */}
        <EnhancedDynamicTable
          data={contactData}
          columns={columns}
          onView={handleView}
          onEdit={null}
          onDelete={handleDelete}
          extraActions={[]}
          showHeader={true}
          enablePagination={true}
          itemsPerPageOptions={[10, 25, 50]}
          defaultItemsPerPage={10}
          showExport={true}
          onExport={handleExport}
          emptyStateMessage="No contact messages found"
          emptyStateSubMessage="Try adjusting your filters"
          isLoading={contactsLoading}
          compact={false}
          columnResizable={true}
          showRowNumbers={true}
        />
      </div>
    </div>
  );
};

export default AdminContactPage;
