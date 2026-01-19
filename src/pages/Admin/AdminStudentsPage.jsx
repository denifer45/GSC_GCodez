import React, { useState, useMemo } from "react";
import EnhancedDynamicTable from "../../components/tables/EnhancedDynamicTable";
import FilterBar from "../../components/FilterBar";
import Button from "../../components/buttons/Button";
import StudentInput from "../../pages/Admin/StudentInput";
import ConfirmationModal from "../../components/modal/ConfirmationModal";
import PopupModel from "../../components/modal/PopupModel";
import Clipboard from "../../components/ui/Clipboard"// Import Clipboard component
import { useAuthStore } from "../../stores/authStore";
import {
  useGetAllStudents,
  useCreateStudent,
  useUpdateStudent,
  useDeleteStudent,
} from "../../hooks/mutations/useStudent";
import { useGetAllCourses } from "../../hooks/mutations/useCourse";
import {
  Mail,
  Phone,
  BookOpen,
  Calendar,
  User,
  Download,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";

const Student = () => {
  const [showForm, setShowForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [filters, setFilters] = useState({
    Course: [],
    dateRange: null,
  });
  const [searchTerm, setSearchTerm] = useState("");

  // Get user from auth store
  const { user } = useAuthStore();

  // API hooks
  const { data: studentsData = {}, isLoading: studentsLoading } =
    useGetAllStudents();
  const { data: coursesData = {} } = useGetAllCourses();
  const createStudentMutation = useCreateStudent();
  const updateStudentMutation = useUpdateStudent(selectedStudent?._id);
  const deleteStudentMutation = useDeleteStudent(selectedStudent?._id);

  // Extract data
  const apiStudents = studentsData?.data || [];
  const allCourses = coursesData?.data || [];

  // Filter and transform data
  const studentData = useMemo(() => {
    let filtered = apiStudents;

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.name?.toLowerCase().includes(term) ||
          student.email?.toLowerCase().includes(term) ||
          student.phoneNumber?.includes(term)
      );
    }

    // Apply course filter
    if (filters.enrolledCourseIds && filters.enrolledCourseIds.length > 0) {
      filtered = filtered.filter((student) => {
        const studentCourses = student.enrolledCourse || [];
        return studentCourses.some((courseId) =>
          filters.enrolledCourseIds.includes(courseId)
        );
      });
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

      filtered = filtered.filter((student) => {
        const studentDate = new Date(student.createdAt);
        return studentDate >= startDate && studentDate <= endDate;
      });
    }

    // ✅ DEFAULT SORT: Latest joined first
    filtered = [...filtered].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Transform data for table
    return filtered.map((student) => {
      const enrolledCourseIds = student.enrolledCourse || [];
      const enrolledCourses = enrolledCourseIds
        .map((courseId) => {
          const course = allCourses.find((c) => c._id === courseId);
          return course
            ? {
              id: course._id,
              title: course.title,
              courseId: course.courseId,
              level: course.level || "Beginner",
            }
            : null;
        })
        .filter(Boolean);

      return {
        id: student._id,
        name: student.name,
        email: student.email,
        phoneNumber: student.phoneNumber,
        enrolledCourses: enrolledCourses,
        enrolledCourseIds: enrolledCourseIds,
        createdAt: student.createdAt,
        _id: student._id,
        originalData: student,
      };
    });
  }, [apiStudents, allCourses, filters, searchTerm]);


  // Filter options with proper counts
  const filterOptions = useMemo(() => {
    const courseOptions = allCourses.map((course) => {
      const count = apiStudents.filter((s) =>
        (s.enrolledCourse || []).includes(course._id)
      ).length;
      return {
        value: course._id,
        label: course.title,
        count: count,
      };
    });

    return {
      Course: courseOptions,
    };
  }, [allCourses, apiStudents]);

  // Event handlers
  const handleEdit = (row) => {
    setSelectedStudent(row.originalData || row);
    setIsEditMode(true);
    setShowForm(true);
  };

  const handleDelete = (row) => {
    setSelectedStudent(row.originalData || row);
    setShowDeleteModal(true);
  };

  const handleView = (row) => {
    setSelectedStudent(row.originalData || row);
    setShowViewModal(true);
  };

  const handleConfirmDelete = () => {
    if (selectedStudent) {
      deleteStudentMutation.mutate(undefined, {
        onSuccess: () => {
          setShowDeleteModal(false);
          setSelectedStudent(null);
        },
      });
    }
  };

  const handleAddStudent = () => {
    setSelectedStudent(null);
    setIsEditMode(false);
    setShowForm(true);
  };

  const handleSubmitStudent = (values) => {
    const payload = {
      name: values.name,
      email: values.email,
      phoneNumber: values.phoneNumber,
    };

    if (isEditMode) {
      updateStudentMutation.mutate(payload, {
        onSuccess: () => {
          setShowForm(false);
          setSelectedStudent(null);
        },
      });
    } else {
      createStudentMutation.mutate(payload, {
        onSuccess: () => {
          setShowForm(false);
        },
      });
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => {
      const updated = { ...prev };
      Object.keys(newFilters).forEach((key) => {
        if (key === "enrolledCourseIds") {
          const values = newFilters[key];
          if (Array.isArray(values)) {
            updated[key] = values;
          }
        } else if (key === "dateRange") {
          updated[key] = newFilters[key];
        }
      });
      return updated;
    });
  };

  const handleClearFilters = () => {
    setFilters({
      enrolledCourseIds: [],
      dateRange: null,
    });
    setSearchTerm("");
  };

  const handleExport = (data) => {
    const exportData = data.map((student) => ({
      Name: student.name,
      Email: student.email,
      Phone: student.phoneNumber,
      "Enrolled Courses": student.enrolledCourses.length,
      "Join Date": new Date(student.createdAt).toLocaleDateString("en-IN"),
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
    link.download = `students_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Define columns with Clipboard
  const columns = [
    {
      key: "name",
      header: "Associate",
      sortable: true,
      width: 240,
      render: (value, row) => (
        <div className="flex items-center justify-between group">
          <div className="flex items-center flex-1 min-w-0">
            <div className="min-w-0">
              <div className="font-medium text-gray-900 truncate">
                {value} <Clipboard value={value} />
              </div>
            </div>
          </div>
          {/* <div className="">
            <Clipboard value={value} />
          </div> */}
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
            <span className="text-sm text-gray-700 truncate">
              {value} <Clipboard value={value} />
            </span>
          </div>
          {/* <div className="">
            <Clipboard value={value} />
          </div> */}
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
              {value} <Clipboard value={value} />
            </span>
          </div>
          {/* <div className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Clipboard value={value} />
          </div> */}
        </div>
      ),
    },
    // {
    //   key: "enrolledCourses",
    //   header: "Courses",
    //   sortable: true,
    //   width: 200,
    //   render: (value) => {
    //     if (!value || value.length === 0) {
    //       return (
    //         <span className="text-sm text-gray-500 flex items-center">
    //           <BookOpen
    //             size={16}
    //             className="mr-2 text-gray-400 flex-shrink-0"
    //           />
    //           No courses
    //         </span>
    //       );
    //     }

    //     return (
    //       <div className="flex flex-col">
    //         <div className="flex items-center">
    //           <BookOpen
    //             size={16}
    //             className="mr-2 text-gray-400 flex-shrink-0"
    //           />
    //           <span className="text-sm font-medium text-gray-900">
    //             {value.length} course{value.length !== 1 ? "s" : ""}
    //           </span>
    //         </div>
    //         <div className="text-xs text-gray-500 mt-1 truncate">
    //           {value
    //             .slice(0, 2)
    //             .map((c) => c.title)
    //             .join(", ")}
    //           {value.length > 2 && ` +${value.length - 2} more`}
    //         </div>
    //       </div>
    //     );
    //   },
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
  ];

  return (
    <div className="">
      {/* Modals */}
      {showForm && (
        <StudentInput
          setShowForm={setShowForm}
          editData={selectedStudent}
          isEdit={isEditMode}
          onSubmit={handleSubmitStudent}
          isLoading={
            isEditMode
              ? updateStudentMutation.isPending
              : createStudentMutation.isPending
          }
        />
      )}

      {showDeleteModal && (
        <ConfirmationModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleConfirmDelete}
          title="Delete Student"
          message={`Are you sure you want to delete "${selectedStudent?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          isLoading={deleteStudentMutation.isPending}
          type="danger"
        />
      )}

      {showViewModal && selectedStudent && (
        <PopupModel
          isOpen={showViewModal}
          setIsOpen={setShowViewModal}
          popupFor="Associates Details"
          small={true}
        >
          <div className="p-6 space-y-6">
            {/* Student Header with Clipboard */}
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {selectedStudent.name?.charAt(0)?.toUpperCase() || "S"}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {selectedStudent.name}
                  </h3>
                  <Clipboard value={selectedStudent.name} />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-gray-600">{selectedStudent.email}</p>
                  <Clipboard value={selectedStudent.email} />
                </div>
              </div>
            </div>

            {/* Student Information Grid with Clipboard */}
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
                          {selectedStudent.email}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedStudent.email} />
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
                          {selectedStudent.phoneNumber}
                        </p>
                      </div>
                    </div>
                    <Clipboard value={selectedStudent.phoneNumber} />
                  </div>
                </div>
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
                        {new Date(selectedStudent.createdAt).toLocaleDateString(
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

                {/* Student ID with Clipboard */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Associates ID
                      </p>
                      <p className="text-gray-900 font-medium font-mono text-sm">
                        {selectedStudent._id}
                      </p>
                    </div>
                    <Clipboard value={selectedStudent._id} />
                  </div>
                </div>
              </div>
            </div>

            {/* Enrolled Courses List */}
            {selectedStudent.enrolledCourse &&
              selectedStudent.enrolledCourse.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                    Enrolled Courses ({selectedStudent.enrolledCourse.length})
                  </h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedStudent.enrolledCourse.map((course) => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {course.title}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs text-gray-500">
                              ID: {course._id}
                            </span>
                            {course.level && (
                              <span className="text-xs px-2 py-1 bg-pink-100 text-pink-800 rounded-full">
                                {course.level}
                              </span>
                            )}
                          </div>
                        </div>
                        <Clipboard value={course.title} />
                      </div>
                    ))}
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
              Associates Management
            </h1>
            <p className="text-gray-600 mt-1">
              Total: {studentData.length} Associates
              {studentData.length !== apiStudents.length &&
                ` (filtered from ${apiStudents.length})`}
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
              searchPlaceholder="Search Associates by name, email, or phone..."
            />
            <Button
              text="Add Associates"
              onSubmit={handleAddStudent}
              style="bg-gradient-to-r from-pink-500 to-pink-600 hover:shadow-lg text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2"
              disabled={studentsLoading}
            />
          </div>
        </div>

        {/* Enhanced Dynamic Table */}
        <EnhancedDynamicTable
          data={studentData}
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
          emptyStateMessage="No Associates found"
          emptyStateSubMessage="Try adjusting your filters or add a new student"
          isLoading={studentsLoading}
          compact={false}
          columnResizable={true}
          showRowNumbers={true}

        />
      </div>
    </div>
  );
};

export default Student;
