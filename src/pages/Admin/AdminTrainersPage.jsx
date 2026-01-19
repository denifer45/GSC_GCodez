// src/pages/admin/Trainer.jsx
import React, { useState, useMemo, useCallback } from "react";
import EnhancedDynamicTable from "../../components/tables/EnhancedDynamicTable";
import FilterBar from "../../components/FilterBar";
import Button from "../../components/buttons/Button";
import TrainerInput from "./TrainerInput";
import ConfirmationModal from "../../components/modal/ConfirmationModal";
import PopupModel from "../../components/modal/PopupModel";
import Clipboard from "../../components/ui/Clipboard";
import { useAuthStore } from "../../stores/authStore";
import {
  useGetAllTrainers,
  useCreateTrainer,
  useUpdateTrainer,
  useDeleteTrainer,
} from "../../hooks/mutations/useTrainer";
import {
  Mail,
  Phone,
  BookOpen,
  Calendar,
  User,
  Award,
  Briefcase,
  Star,
  Users,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

const Trainer = () => {
  const [showForm, setShowForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [filters, setFilters] = useState({
    specialization: [],
    status: [],
    course: [], // Added course filter
    dateRange: null,
  });
  const [searchTerm, setSearchTerm] = useState("");

  // Get user from auth store
  const { user } = useAuthStore();

  // API hooks
  const { data: trainersData = {}, isLoading: trainersLoading } =
    useGetAllTrainers();
  const createTrainerMutation = useCreateTrainer();
  const updateTrainerMutation = useUpdateTrainer(selectedTrainer?._id);
  const deleteTrainerMutation = useDeleteTrainer(selectedTrainer?._id);

  // Extract data
  const apiTrainers = trainersData?.data || [];

  // Memoized filter options - UPDATED with course filter
  const filterOptions = useMemo(() => {
    // Calculate specialization options
    const specializations = new Map();

    // Calculate course options
    const courseMap = new Map();

    apiTrainers.forEach((trainer) => {
      // Process specialization
      if (trainer.specialization) {
        const specs = trainer.specialization
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        specs.forEach((spec) => {
          specializations.set(spec, (specializations.get(spec) || 0) + 1);
        });
      }

      // Process assigned courses for filter
      const courses = trainer.courses || trainer.assignedCourse || [];
      courses.forEach((course) => {
        const courseName = course.name || course.title;
        if (courseName) {
          courseMap.set(courseName, (courseMap.get(courseName) || 0) + 1);
        }
      });
    });

    const specializationOptions = Array.from(specializations.entries())
      .map(([value, count]) => ({
        value,
        label: value,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    // Course options
    const courseOptions = Array.from(courseMap.entries())
      .map(([value, count]) => ({
        value,
        label: value,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    // Calculate status options
    const verifiedCount = apiTrainers.filter((t) => t.verified).length;
    const unverifiedCount = apiTrainers.length - verifiedCount;

    return {
      specialization: specializationOptions,
      course: courseOptions, // Added course filter options
      status: [
        { value: "verified", label: "Verified", count: verifiedCount },
        { value: "unverified", label: "Unverified", count: unverifiedCount },
      ],
    };
  }, [apiTrainers]);

  // Optimized filter function - UPDATED with course filter
  const filterTrainers = useCallback((trainers, filters, searchTerm) => {
    if (!trainers.length) return [];

    const term = searchTerm.toLowerCase().trim();

    return trainers.filter((trainer) => {
      // Apply search filter
      if (term) {
        const matchesSearch =
          trainer.name?.toLowerCase().includes(term) ||
          trainer.email?.toLowerCase().includes(term) ||
          trainer.phoneNumber?.includes(term) ||
          trainer.specialization?.toLowerCase().includes(term);

        if (!matchesSearch) return false;
      }

      // Apply specialization filter
      if (filters.specialization.length > 0) {
        const trainerSpecs = trainer.specialization
          ? trainer.specialization.split(",").map((s) => s.trim().toLowerCase())
          : [];

        const hasMatchingSpec = filters.specialization.some((filterSpec) =>
          trainerSpecs.includes(filterSpec.toLowerCase())
        );

        if (!hasMatchingSpec) return false;
      }

      // Apply course filter
      if (filters.course.length > 0) {
        const courses = trainer.courses || trainer.assignedCourse || [];
        const courseNames = courses
          .map((course) => (course.name || course.title || "").toLowerCase())
          .filter(Boolean);

        const hasMatchingCourse = filters.course.some((filterCourse) => {
          return courseNames.includes(filterCourse.toLowerCase());
        });

        if (!hasMatchingCourse) return false;
      }

      // Apply status filter
      if (filters.status.length > 0) {
        const trainerStatus = trainer.verified ? "verified" : "unverified";
        if (!filters.status.includes(trainerStatus)) return false;
      }

      // Apply date range filter
      if (filters.dateRange?.startDate && filters.dateRange?.endDate) {
        const startDate = new Date(filters.dateRange.startDate);
        const endDate = new Date(filters.dateRange.endDate);
        endDate.setHours(23, 59, 59, 999);

        const trainerDate = new Date(trainer.createdAt);
        if (trainerDate < startDate || trainerDate > endDate) return false;
      }

      return true;
    });
  }, []);

  // Memoized trainer data with filtering - UPDATED
  const trainerData = useMemo(() => {
    const filtered = filterTrainers(apiTrainers, filters, searchTerm);

    // Transform data for table
    return filtered.map((trainer) => {
      // Calculate assigned courses count
      const assignedCourses = trainer.courses || trainer.assignedCourse || [];
      const assignedCoursesCount = assignedCourses.length;

      // Get course names for display
      const courseNames = assignedCourses
        .map((course) => course.name || course.title)
        .filter(Boolean)
        .join(", ");

      return {
        id: trainer._id,
        name: trainer.name,
        email: trainer.email,
        phoneNumber: trainer.phoneNumber,
        specialization: trainer.specialization || "Not specified",
        experience: trainer.experience || 0,
        verified: trainer.verified || false,
        assignedCourse: assignedCourses, // Keep original array
        assignedCourseCount: assignedCoursesCount,
        courseNames, // For display
        studentsCount: trainer.studentsCount || 0,
        revenue: trainer.revenue || 0,
        avgCompletion: trainer.avgCompletion || 0,
        createdAt: trainer.createdAt,
        lastActive: trainer.lastActive || trainer.updatedAt,
        _id: trainer._id,
        originalData: trainer,
      };
    });
  }, [apiTrainers, filters, searchTerm, filterTrainers]);

  // Optimized event handlers
  const handleEdit = useCallback((row) => {
    setSelectedTrainer(row.originalData || row);
    setIsEditMode(true);
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((row) => {
    setSelectedTrainer(row.originalData || row);
    setShowDeleteModal(true);
  }, []);

  const handleView = useCallback((row) => {
    setSelectedTrainer(row.originalData || row);
    setShowViewModal(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (selectedTrainer) {
      deleteTrainerMutation.mutate(undefined, {
        onSuccess: () => {
          setShowDeleteModal(false);
          setSelectedTrainer(null);
        },
      });
    }
  }, [selectedTrainer, deleteTrainerMutation]);

  const handleAddTrainer = useCallback(() => {
    setSelectedTrainer(null);
    setIsEditMode(false);
    setShowForm(true);
  }, []);

  const handleSubmitTrainer = useCallback(
    (values) => {
      const payload = {
        name: values.name,
        email: values.email,
        phoneNumber: values.phoneNumber,
        specialization: values.specialization,
        experience: values.experience,
        verified: values.verified || false,
      };

      if (isEditMode && selectedTrainer?._id) {
        updateTrainerMutation.mutate(payload, {
          onSuccess: () => {
            setShowForm(false);
            setSelectedTrainer(null);
          },
        });
      } else {
        createTrainerMutation.mutate(payload, {
          onSuccess: () => {
            setShowForm(false);
          },
        });
      }
    },
    [isEditMode, selectedTrainer, updateTrainerMutation, createTrainerMutation]
  );

  // Fixed filter change handler
  const handleFilterChange = useCallback((newFilters) => {
    setFilters((prev) => {
      const updated = { ...prev };

      Object.keys(newFilters).forEach((key) => {
        if (key === "dateRange") {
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
      specialization: [],
      status: [],
      course: [], // Clear course filter too
      dateRange: null,
    });
    setSearchTerm("");
  }, []);

  // Updated export to include course names
  const handleExport = useCallback((data) => {
    const exportData = data.map((trainer) => ({
      Name: trainer.name,
      Email: trainer.email,
      Phone: trainer.phoneNumber || "N/A",
      Specialization: trainer.specialization,
      Experience: `${trainer.experience || 0} years`,
      "Assigned Courses": trainer.assignedCourseCount,
      "Course Names": trainer.courseNames || "None",
      "Students Count": trainer.studentsCount || 0,
      "Join Date": new Date(trainer.createdAt).toLocaleDateString("en-IN"),
      Status: trainer.verified ? "Verified" : "Unverified",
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
    link.download = `trainers_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  // Define columns with useMemo - UPDATED to show course names
  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Trainer",
        sortable: true,
        width: 240,
        render: (value, row) => (
          <div className="flex items-center group">
            <div className="flex items-center flex-1">
              <div className="min-w-0">
                <div className="font-medium text-gray-900 truncate flex items-center">
                  {value}
                  {row.verified && (
                    <CheckCircle size={14} className="ml-1 text-green-500" />
                  )}
                </div>
                
              </div>
            </div>
            <Clipboard value={value} />
          </div>
        ),
      },
      {
        key: "email",
        header: "Email",
        sortable: true,
        width: 260,
        render: (value) => (
          <div className="flex items-center justify-between group">
            <div className="flex items-center flex-1 min-w-0">
              <span className="text-sm text-gray-700 truncate">{value}</span>
            </div>
            <Clipboard value={value} />
          </div>
        ),
      },
      {
        key: "phoneNumber",
        header: "Phone",
        sortable: true,
        width: 170,
        render: (value) => (
          <div className="flex items-center justify-between group">
            <div className="flex items-center flex-1 min-w-0">
              <span className="text-sm text-gray-900 truncate">
                {value || "N/A"}
              </span>
            </div>
            {value && <Clipboard value={value} />}
          </div>
        ),
      },
      {
        key: "assignedCourseCount",
        header: "Assigned Courses",
        sortable: true,
        width: 150,
        render: (value, row) => (
          <div className="flex items-center">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900">
                {value}
              </span>
              <span className="text-xs text-gray-500">courses</span>
            </div>
          </div>
        ),
      },
      // {
      //   key: "specialization",
      //   header: "Specialization",
      //   sortable: true,
      //   width: 180,
      //   render: (value) => (
      //     <div className="flex items-center">
      //       <span className="text-sm text-gray-700 truncate">
      //         {value || "Not specified"}
      //       </span>
      //     </div>
      //   ),
      // },
      // {
      //   key: "verified",
      //   header: "Status",
      //   sortable: true,
      //   width: 120,
      //   render: (value) => (
      //     <div className="flex items-center">
      //       <span
      //         className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
      //           value
      //             ? "bg-green-100 text-green-800"
      //             : "bg-gray-100 text-gray-800"
      //         }`}
      //       >
      //         {value ? "Verified" : "Unverified"}
      //       </span>
      //     </div>
      //   ),
      // },
      {
        key: "createdAt",
        header: "Join Date",
        sortable: true,
        width: 160,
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
      {/* Modals */}
      {showForm && (
        <TrainerInput
          setShowForm={setShowForm}
          editData={selectedTrainer}
          isEdit={isEditMode}
          onSubmit={handleSubmitTrainer}
          isLoading={
            isEditMode
              ? updateTrainerMutation.isPending
              : createTrainerMutation.isPending
          }
        />
      )}

      {showDeleteModal && (
        <ConfirmationModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleConfirmDelete}
          title="Delete Trainer"
          message={`Are you sure you want to delete "${selectedTrainer?.name}"? This will also remove them from all assigned courses.`}
          confirmText="Delete"
          cancelText="Cancel"
          isLoading={deleteTrainerMutation.isPending}
          type="danger"
        />
      )}

      {showViewModal && selectedTrainer && (
        <PopupModel
          isOpen={showViewModal}
          setIsOpen={setShowViewModal}
          popupFor="Trainer Details"
          small={false}
        >
          <div className="p-6 space-y-6">
            {/* Trainer Header */}
            <div className="flex items-center space-x-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                {selectedTrainer.name?.charAt(0)?.toUpperCase() || "T"}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {selectedTrainer.name}
                    </h3>
                    {selectedTrainer.verified && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <CheckCircle size={14} className="mr-1" />
                        Verified
                      </span>
                    )}
                  </div>
                  <Clipboard value={selectedTrainer.name} />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-gray-600">{selectedTrainer.email}</p>
                  <Clipboard value={selectedTrainer.email} />
                </div>
              </div>
            </div>

            {/* Trainer Information Grid */}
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
                          {selectedTrainer.email}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedTrainer.email} />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Phone className="text-pink-500" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Phone
                        </p>
                        <p className="text-gray-900 font-medium">
                          {selectedTrainer.phoneNumber || "N/A"}
                        </p>
                      </div>
                    </div>
                    {selectedTrainer.phoneNumber && (
                      <Clipboard value={selectedTrainer.phoneNumber} />
                    )}
                  </div>
                </div>

                {/* <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Award className="text-pink-500" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Experience
                      </p>
                      <p className="text-gray-900 font-medium">
                        {selectedTrainer.experience || 0} years
                      </p>
                    </div>
                  </div>
                </div> */}
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-pink-500" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Join Date
                      </p>
                      <p className="text-gray-900 font-medium">
                        {new Date(selectedTrainer.createdAt).toLocaleDateString(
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

                {/* Assigned Courses Section */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3 mb-3">
                    <BookOpen className="text-pink-500" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Assigned Courses
                      </p>
                      <p className="text-gray-900 font-medium">
                        {selectedTrainer.courses?.length ||
                          selectedTrainer.assignedCourse?.length ||
                          0}{" "}
                        courses
                      </p>
                    </div>
                  </div>

                  {/* Course List */}
                  {selectedTrainer.courses?.length > 0 ||
                  selectedTrainer.assignedCourse?.length > 0 ? (
                    <div className="space-y-2 mt-3">
                      {(
                        selectedTrainer.courses ||
                        selectedTrainer.assignedCourse ||
                        []
                      ).map((course, index) => (
                        <div
                          key={course.id || course._id || index}
                          className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50"
                        >
                          <div className="flex items-center space-x-3">
                            <BookOpen size={16} className="text-gray-400" />
                            <span className="text-gray-800 font-medium">
                              {course.name ||
                                course.title ||
                                `Course ${index + 1}`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-2">
                        <BookOpen size={20} className="text-gray-400" />
                      </div>
                      <p className="text-gray-500 text-sm">
                        No courses assigned
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Specialization */}
            {selectedTrainer.specialization && (
              <div className="p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-100">
                <div className="flex items-center space-x-3">
                  <Briefcase className="text-pink-500" size={20} />
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Specialization
                    </p>
                    <p className="text-gray-900 font-medium">
                      {selectedTrainer.specialization}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </PopupModel>
      )}

      {/* Main Content */}
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Trainer Management
            </h1>
            <p className="text-gray-600 mt-1">
              Total: {trainerData.length} trainers
              {trainerData.length !== apiTrainers.length &&
                ` (filtered from ${apiTrainers.length})`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter Bar - Now includes course filter */}
            <FilterBar
              onSearchChange={setSearchTerm}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
              filterOptions={filterOptions}
              activeFilters={filters}
              searchPlaceholder="Search trainers by name, email, specialization..."
            />
            <Button
              text="Add Trainer"
              onSubmit={handleAddTrainer}
              style="bg-gradient-to-r from-pink-500 to-pink-600 hover:shadow-lg text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2"
              disabled={trainersLoading}
            />
          </div>
        </div>

        {/* Enhanced Dynamic Table */}
        <EnhancedDynamicTable
          data={trainerData}
          columns={columns}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
          showHeader={true}
          enablePagination={true}
          itemsPerPageOptions={[10, 25, 50]}
          defaultItemsPerPage={10}
          showExport={true}
          onExport={handleExport}
          emptyStateMessage="No trainers found"
          emptyStateSubMessage="Try adjusting your filters or add a new trainer"
          isLoading={trainersLoading}
          compact={false}
          columnResizable={true}
          showRowNumbers={true}
        />
      </div>
    </div>
  );
};

export default Trainer;
