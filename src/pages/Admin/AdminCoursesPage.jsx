// src/pages/admin/Course.jsx
import React, { useState, useMemo, useCallback } from "react";
import EnhancedDynamicTable from "../../components/tables/EnhancedDynamicTable";
import FilterBar from "../../components/FilterBar";
import Button from "../../components/buttons/Button";
import CourseInput from "./CourseInput";
import ConfirmationModal from "../../components/modal/ConfirmationModal";
import PopupModel from "../../components/modal/PopupModel";
import Clipboard from "../../components/ui/Clipboard";
import { useCloneCourse } from "../../hooks/mutations/useCourse";
import { useAuthStore } from "../../stores/authStore";
import {
  useGetAllAdminCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
} from "../../hooks/mutations/useCourse";
import { useGetAllTrainers } from "../../hooks/mutations/useTrainer";
import {
  BookOpen,
  Users,
  DollarSign,
  Calendar,
  Tag,
  CheckCircle,
  Award,
  Layers,
  Package,
  Globe,
  CopyPlus,
  RefreshCw,
  Eye,
  Download,
  X,
  Mail,
  Phone,
  User,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const Course = () => {
  const [showForm, setShowForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCourseEnrollments, setSelectedCourseEnrollments] = useState(
    []
  );
  const [showCloneModal, setShowCloneModal] = useState(false);
  const [cloneStartDate, setCloneStartDate] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [filters, setFilters] = useState({
    type: [],
    language: [],
    trainer: [],
    dateRange: null,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [enrollmentsPage, setEnrollmentsPage] = useState(1);
  const enrollmentsPerPage = 20;

  // Get user from auth store
  const { user } = useAuthStore();

  // API hooks
  const { data: coursesData = {}, isLoading: coursesLoading } =
    useGetAllAdminCourses();
  const { data: trainersData = {}, isLoading: trainersLoading } =
    useGetAllTrainers();
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse(selectedCourse?._id);
  const deleteCourseMutation = useDeleteCourse(selectedCourse?._id);
  const cloneCourseMutation = useCloneCourse(selectedCourse?._id);

  // Extract data
  const apiCourses = coursesData?.data || [];
  const apiTrainers = trainersData?.data || [];

  // Memoized filter options
  const filterOptions = useMemo(() => {
    // Calculate trainer counts
    const trainerCounts = apiTrainers.map((trainer) => {
      const count = apiCourses.filter(
        (course) =>
          course.trainerId?._id === trainer._id ||
          course.trainerId === trainer._id
      ).length;
      return {
        value: trainer._id,
        label: trainer.name,
        count: count,
      };
    });

    // Calculate language options
    const languageCounts = {};
    apiCourses.forEach((course) => {
      const language = course.language || "Tamil";
      languageCounts[language] = (languageCounts[language] || 0) + 1;
    });

    const languageOptions = Object.entries(languageCounts).map(
      ([value, count]) => ({
        value,
        label: value,
        count,
      })
    );

    return {
      type: [
        {
          value: "paid",
          label: "Paid",
          count: apiCourses.filter((c) => c.isPaid).length,
        },
        {
          value: "free",
          label: "Free",
          count: apiCourses.filter((c) => !c.isPaid).length,
        },
      ],
      language: languageOptions,
      trainer: trainerCounts,
    };
  }, [apiCourses, apiTrainers]);

  // Optimized filter function
  const filterCourses = useCallback((courses, filters, searchTerm) => {
    if (!courses.length) return [];

    const term = searchTerm.toLowerCase().trim();

    return courses.filter((course) => {
      // Apply search filter
      if (term) {
        const matchesSearch =
          course.title?.toLowerCase().includes(term) ||
          course.courseId?.toLowerCase().includes(term) ||
          course.description?.toLowerCase().includes(term) ||
          course.category?.toLowerCase().includes(term) ||
          course.language?.toLowerCase().includes(term);

        if (!matchesSearch) return false;
      }

      // Apply type filter
      if (filters.type.length > 0) {
        const courseType = course.isPaid ? "paid" : "free";
        if (!filters.type.includes(courseType)) return false;
      }

      // Apply language filter
      if (filters.language.length > 0) {
        const courseLanguage = course.language || "Tamil";
        if (!filters.language.includes(courseLanguage)) return false;
      }

      // Apply trainer filter
      if (filters.trainer.length > 0) {
        const courseTrainerId = course.trainerId?._id || course.trainerId;
        if (!filters.trainer.includes(courseTrainerId)) return false;
      }

      // Apply date range filter
      if (filters.dateRange?.startDate && filters.dateRange?.endDate) {
        const startDate = new Date(filters.dateRange.startDate);
        const endDate = new Date(filters.dateRange.endDate);
        endDate.setHours(23, 59, 59, 999);

        const courseDate = new Date(course.createdAt);
        if (courseDate < startDate || courseDate > endDate) return false;
      }

      return true;
    });
  }, []);

  // Memoized course data with filtering and sorting by latest date
  const courseData = useMemo(() => {
    const filtered = filterCourses(apiCourses, filters, searchTerm);

    const transformed = filtered.map((course) => ({
      id: course._id,
      title: course.title,
      courseId: course.courseId,
      description: course.description,
      category: course.category || "Uncategorized",
      price: course.price || 0,
      saccode: course.saccode || "",
      isPaid: course.isPaid,
      students: course.enrollments?.length || 0,
      level: course.level || "Beginner",
      startDate: course.startDate,
      language: course.language || "Tamil",
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
      trainer: course?.trainerId?.name || "N/A",
      _id: course._id,
      originalData: course,
    }));

    // Sort by latest createdAt first (descending)
    return transformed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [apiCourses, filters, searchTerm, filterCourses]);

  // Calculate paginated enrollments
  const paginatedEnrollments = useMemo(() => {
    const startIndex = (enrollmentsPage - 1) * enrollmentsPerPage;
    return selectedCourseEnrollments.slice(startIndex, startIndex + enrollmentsPerPage);
  }, [selectedCourseEnrollments, enrollmentsPage]);

  const totalEnrollmentsPages = Math.ceil(selectedCourseEnrollments.length / enrollmentsPerPage);

  // Optimized event handlers
  const handleEdit = useCallback((row) => {
    setSelectedCourse(row.originalData || row);
    setIsEditMode(true);
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((row) => {
    setSelectedCourse(row.originalData || row);
    setShowDeleteModal(true);
  }, []);

  const handleClone = useCallback((row) => {
    setSelectedCourse(row.originalData || row);
    setShowCloneModal(true);
  }, []);

  const handleViewStudents = useCallback((row) => {
    const course = row.originalData || row;
    setSelectedCourse(course);
    setSelectedCourseEnrollments(course.enrollments || []);
    setEnrollmentsPage(1);
    setShowStudentsModal(true);
  }, []);

  const handleConfirmClone = useCallback(() => {
    if (selectedCourse && cloneStartDate) {
      cloneCourseMutation.mutate(
        { startDate: cloneStartDate },
        {
          onSuccess: () => {
            setShowCloneModal(false);
            setSelectedCourse(null);
            setCloneStartDate("");
          },
        }
      );
    }
  }, [selectedCourse, cloneStartDate, cloneCourseMutation]);

  const handleConfirmDelete = useCallback(() => {
    if (selectedCourse) {
      deleteCourseMutation.mutate(undefined, {
        onSuccess: () => {
          setShowDeleteModal(false);
          setSelectedCourse(null);
        },
      });
    }
  }, [selectedCourse, deleteCourseMutation]);

  const handleAddCourse = useCallback(() => {
    setSelectedCourse(null);
    setIsEditMode(false);
    setShowForm(true);
  }, []);

  const handleSubmitCourse = useCallback(
    (values) => {
      const payload = {
        title: values.title,
        thumbnail: values.thumbnail,
        description: values.description,
        saccode: values.saccode,
        category: values.category,
        level: values.level,
        isPaid: values.isPaid,
        price: values.price || 0,
        startDate: values.startDate,
        language: values.language,
        gst: values.gst,
        trainerId: values.trainerId,
      };

      if (isEditMode && selectedCourse?._id) {
        updateCourseMutation.mutate(payload, {
          onSuccess: () => {
            setShowForm(false);
            setSelectedCourse(null);
          },
        });
      } else {
        createCourseMutation.mutate(payload, {
          onSuccess: () => {
            setShowForm(false);
          },
        });
      }
    },
    [isEditMode, selectedCourse, updateCourseMutation, createCourseMutation]
  );

  // Fixed filter change handler
  const handleFilterChange = useCallback((newFilters) => {
    setFilters((prev) => {
      const updated = { ...prev };

      Object.keys(newFilters).forEach((key) => {
        if (key === "dateRange") {
          updated[key] = newFilters[key];
        } else {
          // Ensure we're working with arrays
          updated[key] = Array.isArray(newFilters[key]) ? newFilters[key] : [];
        }
      });

      return updated;
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      type: [],
      language: [],
      trainer: [],
      dateRange: null,
    });
    setSearchTerm("");
  }, []);

  const handleExport = useCallback((data) => {
    const exportData = data.map((course) => ({
      "Course ID": course.courseId,
      "Course Name": course.title,
      Category: course.category,
      Level: course.level,
      Language: course.language,
      Type: course.isPaid ? "Paid" : "Free",
      Price: course.isPaid ? `₹${course.price}` : "Free",
      Students: course.enrollments?.length || 0,
      "Start Date": course.startDate
        ? new Date(course.startDate).toLocaleDateString("en-IN")
        : "N/A",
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
    link.download = `courses_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const handleExportStudents = useCallback(() => {
    if (!selectedCourseEnrollments.length) return;

    const exportData = selectedCourseEnrollments.map((enrollment, index) => ({
      "S.No": index + 1,
      "Associate Name": enrollment.userId?.name || "N/A",
      "Email": enrollment.userId?.email || "N/A",
      "Phone": enrollment.userId?.phoneNumber || "N/A",
      "Enrollment Date": new Date(enrollment.enrolledAt).toLocaleDateString("en-IN"),
      "Status": enrollment.status || "enrolled",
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
    link.download = `students_${selectedCourse?.courseId || "course"}_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [selectedCourseEnrollments, selectedCourse]);

  // Define columns with useMemo
  const columns = useMemo(
    () => [
      {
        key: "title",
        header: "Course",
        sortable: true,
        width: 250,
        render: (value, row) => (
          <div className="flex items-center justify-between group">
            <div className="flex items-center flex-1 min-w-0">
              <div className="min-w-0">
                <div className="font-medium text-pretty text-gray-900 truncate flex items-center">
                  {value.slice(0, 50) + (value.length > 50 ? "..." : "")}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  ID: {row.courseId}
                </div>
              </div>
            </div>
            <Clipboard value={value} />
          </div>
        ),
      },
      {
        key: "saccode",
        header: "SACCode",
        sortable: true,
        width: 140,
        render: (value) => (
          <div className="flex items-center">
            <span
              className={`text-sm ${value ? "text-gray-900" : "text-gray-400 italic"
                }`}
            >
              {value || "Not Available"}
            </span>
          </div>
        ),
      },
      {
        key: "language",
        header: "Language",
        sortable: true,
        width: 120,
        render: (value) => (
          <div className="flex items-center">
            <span className="text-sm text-gray-900">{value}</span>
          </div>
        ),
      },
      {
        key: "isPaid",
        header: "Type",
        sortable: true,
        width: 100,
        render: (value, row) => (
          <div className="flex flex-col">
            <span
              className={`text-sm font-medium ${value ? "text-gray-900" : "text-green-700"
                }`}
            >
              {value ? "Paid" : "Free"}
            </span>
            {value && (
              <span className="text-xs text-gray-500">₹{row.price}</span>
            )}
          </div>
        ),
      },
      {
        key: "students",
        header: "Associate",
        sortable: true,
        width: 120,
        render: (value) => (
          <div className="flex items-center">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900">
                {value}
              </span>
              <span className="text-xs text-gray-500">enrolled</span>
            </div>
          </div>
        ),
      },
      {
        key: "trainer",
        header: "Trainer",
        sortable: true,
        width: 120,
        render: (value) => (
          <div className="flex items-center">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900">
                {value}
              </span>
            </div>
          </div>
        ),
      },
      {
        key: "startDate",
        header: "Start Date",
        sortable: true,
        width: 160,
        render: (value) => (
          <div className="flex items-center">
            <div className="flex flex-col">
              <span className="text-sm text-gray-900">
                {value ? new Date(value).toLocaleDateString("en-IN") : "N/A"}
              </span>
              {/* <span className="text-xs text-gray-500">
                {value
                  ? new Date(value).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                  : ""}
              </span> */}
            </div>
          </div>
        ),
      },
      // {
      //   key: "createdAt",
      //   header: "Created Date",
      //   sortable: true,
      //   width: 160,
      //   render: (value) => (
      //     <div className="flex items-center">
      //       <div className="flex flex-col">
      //         <span className="text-sm text-gray-900">
      //           {new Date(value).toLocaleDateString("en-IN")}
      //         </span>
      //         <span className="text-xs text-gray-500">
      //           {new Date(value).toLocaleTimeString("en-IN", {
      //             hour: "2-digit",
      //             minute: "2-digit",
      //           })}
      //         </span>
      //       </div>
      //     </div>
      //   ),
      // },
    ],
    []
  );

  // Extra actions for the table
  const extraActions = useMemo(
    () => [
      {
        icon: CopyPlus,
        label: "Clone new Course",
        onClick: handleClone,
      },
      {
        icon: (props) => (
          <Eye {...props} className="text-blue-600 hover:text-blue-700" />
        ),
        label: "View Associate",
        onClick: handleViewStudents,
      },
    ],
    [handleClone, handleViewStudents]
  );

  return (
    <div className="">
      {/* Course Form Modal */}
      {showForm && (
        <PopupModel
          isOpen={showForm}
          setIsOpen={(value) => {
            setShowForm(value);
            if (!value) {
              setSelectedCourse(null);
            }
          }}
          popupFor={isEditMode ? "Edit Course" : "Add New Course"}
          small={false}
        >
          <CourseInput
            setShowForm={setShowForm}
            editData={selectedCourse}
            isEdit={isEditMode}
            onSubmit={handleSubmitCourse}
            isLoading={
              isEditMode
                ? updateCourseMutation.isPending
                : createCourseMutation.isPending
            }
          />
        </PopupModel>
      )}


      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmationModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleConfirmDelete}
          title="Delete Course"
          message={`Are you sure you want to delete "${selectedCourse?.title}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
          isLoading={deleteCourseMutation.isPending}
        />
      )}

      {/* Clone Course Modal */}
      {showCloneModal && (
        <ConfirmationModal
          isOpen={showCloneModal}
          onClose={() => {
            setShowCloneModal(false);
            setCloneStartDate("");
          }}
          onConfirm={handleConfirmClone}
          title="Clone Course"
          message={
            <div className="space-y-3">
              <p className="text-gray-700">
                Cloning course: <strong className="text-gray-900">{selectedCourse?.title}</strong>
              </p>
              <p className="text-sm text-gray-600">
                This will create a new course with the same content but a new schedule.
              </p>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Start Date *
                </label>
                <input
                  type="date"
                  value={cloneStartDate}
                  onChange={(e) => setCloneStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          }
          confirmText="Clone Course"
          cancelText="Cancel"
          type="success"
          isLoading={cloneCourseMutation.isPending}
          confirmDisabled={!cloneStartDate}
        />
      )}

      {/* View Students Modal */}
      {showStudentsModal && (
        <PopupModel
          isOpen={showStudentsModal}
          setIsOpen={(value) => {
            setShowStudentsModal(value);
            if (!value) {
              setSelectedCourse(null);
              setSelectedCourseEnrollments([]);
              setEnrollmentsPage(1);
            }
          }}
          popupFor={`Associates - ${selectedCourse?.title}`}
          small={false}
        >
          <div className="space-y-6 h-full  flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between bg-white border-b pb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-6 w-6 text-pink-600" />
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {selectedCourse?.title}
                    </h3>
                    <div className="flex items-center gap-4 mt-1">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Course ID:</span> {selectedCourse?.courseId}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Total Associates:</span>{" "}
                        <span className="font-bold text-pink-600">
                          {selectedCourseEnrollments.length}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  text="Export List"
                  icon={Download}
                  style="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
                  onClick={handleExportStudents}
                  disabled={selectedCourseEnrollments.length === 0}
                />
                {/* <Button
                  icon={X}
                  style="bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-lg"
                  onClick={() => {
                    setShowStudentsModal(false);
                    setSelectedCourse(null);
                    setSelectedCourseEnrollments([]);
                  }}
                /> */}
              </div>
            </div>

            {/* Students Table Container with Auto-scroll */}
            <div className="flex-1  bg-white rounded-lg border border-gray-200">
              {selectedCourseEnrollments.length > 0 ? (
                <>
                  <div className="overflow-y-auto h-full max-h-[calc(100vh-220px)]">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0 z-10">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            #
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Associate Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Phone
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Enrolled At
                          </th>

                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {paginatedEnrollments.map((enrollment, index) => {
                          const globalIndex = (enrollmentsPage - 1) * enrollmentsPerPage + index + 1;
                          return (
                            <tr key={enrollment._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {globalIndex}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-8 w-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                                    {enrollment.userId?.name?.charAt(0)?.toUpperCase() || "A"}
                                  </div>
                                  <div className="ml-3">
                                    <div className="text-sm font-medium text-gray-900">
                                      {enrollment.userId?.name || "N/A"}
                                    </div>

                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center text-sm text-gray-900">
                                  {/* <Mail className="h-4 w-4 mr-2 text-gray-400" /> */}
                                  {enrollment.userId?.email || "N/A"}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center text-sm text-gray-900">
                                  {/* <Phone className="h-4 w-4 mr-2 text-gray-400" /> */}
                                  {enrollment.userId?.phoneNumber || "N/A"}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div className="flex flex-col">
                                  <span>
                                    {new Date(enrollment.enrolledAt).toLocaleDateString("en-IN")}
                                  </span>
                                  <span className="text-xs">
                                    {new Date(enrollment.enrolledAt).toLocaleTimeString("en-IN", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>
                              </td>

                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Controls */}
                  {totalEnrollmentsPages > 1 && (
                    <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing <span className="font-medium">{(enrollmentsPage - 1) * enrollmentsPerPage + 1}</span>{" "}
                        to <span className="font-medium">
                          {Math.min(enrollmentsPage * enrollmentsPerPage, selectedCourseEnrollments.length)}
                        </span>{" "}
                        of <span className="font-medium">{selectedCourseEnrollments.length}</span> associates
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          icon={ChevronUp}
                          style="bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-lg disabled:opacity-50"
                          onClick={() => setEnrollmentsPage(prev => Math.max(1, prev - 1))}
                          disabled={enrollmentsPage === 1}
                        />
                        <span className="text-sm font-medium text-gray-700">
                          Page {enrollmentsPage} of {totalEnrollmentsPages}
                        </span>
                        <Button
                          icon={ChevronDown}
                          style="bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-lg disabled:opacity-50"
                          onClick={() => setEnrollmentsPage(prev => Math.min(totalEnrollmentsPages, prev + 1))}
                          disabled={enrollmentsPage === totalEnrollmentsPages}
                        />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8">
                  <Users className="h-16 w-16 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Associates Yet
                  </h3>
                  <p className="text-gray-600 text-center max-w-md">
                    No one has enrolled in this course yet. Associates will appear here once they enroll.
                  </p>
                </div>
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
            <h1 className="text-2xl lg:text-2xl font-bold text-gray-900">
              Course Management
            </h1>
            <p className="text-gray-600 mt-1">
              Total: {courseData.length} courses
              {courseData.length !== apiCourses.length &&
                ` (filtered from ${apiCourses.length})`}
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
              searchPlaceholder="Search courses by name, ID, or description..."
              showActiveFilters={false}
            />
            <Button
              text="Add Course"
              onSubmit={handleAddCourse}
              style="bg-gradient-to-r from-pink-500 to-pink-600 hover:shadow-lg text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2"
              disabled={coursesLoading}
            />
          </div>
        </div>

        {/* Enhanced Dynamic Table with default sorting */}
        <EnhancedDynamicTable
          data={courseData}
          columns={columns}
          extraActions={extraActions}
          onEdit={handleEdit}
          onDelete={handleDelete}
          showHeader={true}
          enablePagination={true}
          itemsPerPageOptions={[10, 25, 50]}
          defaultItemsPerPage={10}
          showExport={true}
          onExport={handleExport}
          emptyStateMessage="No courses found"
          emptyStateSubMessage="Try adjusting your filters or add a new course"
          isLoading={coursesLoading}
          compact={false}
          columnResizable={true}
          showRowNumbers={true}
          defaultSortKey="createdAt"
          defaultSortDirection="desc"
        />
      </div>
    </div>
  );
};

export default Course;