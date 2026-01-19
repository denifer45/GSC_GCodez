// src/hooks/mutations/useCourse.js
import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// GET ALL Courses
export const useGetAllCourses = () =>
  useApiQuery(["courses"], API_URLS.GET_ALL_COURSES, {}, true);
export const useGetAllAdminCourses = () =>
  useApiQuery(["courses"], API_URLS.GET_ALL_ADMIN_COURSES, {}, true);

// GET Course by ID
export const useGetCourseById = (id) =>
  useApiQuery(["course", id], `${API_URLS.GET_ALL_COURSES}/${id}`, {}, true);

// GET Trainer Course by ID
export const useGetTrainerCourseById = (id) =>
  useApiQuery(["trainerCourse"], API_URLS.GET_ALL_TRAINER_COURSES(id), {}, true);

// GET Available Slots for a Course (Fixed to match backend)
export const useGetAvailableSlots = (courseId) =>
  useApiQuery(
    ["availableSlots", courseId],
    API_URLS.GET_AVAILABLE_SLOTS(courseId),
    {},
    !!courseId // Only fetch if courseId exists
  );

// GET Enrolled Courses for Student
export const useGetStudentCourses = (id) =>
  useApiQuery(["userCourses", id], API_URLS.GET_ENROLLED_COURSES(id), {}, true);

// CREATE Course
export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.CREATE_COURSE,
    "post",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Course created successfully");
        queryClient.invalidateQueries({ queryKey: ["courses"] });
      },
      onError: (err) => {
        toast.error(err.message || "Failed to create course");
      },
    },
    true
  );
};

// UPDATE Course
export const useUpdateCourse = (id) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    `${API_URLS.GET_ALL_COURSES}/${id}`,
    "put",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Course updated successfully");
        queryClient.invalidateQueries({ queryKey: ["courses"] });
        queryClient.invalidateQueries({ queryKey: ["course", id] });
      },
      onError: (err) => {
        toast.error(err.message || "Failed to update course");
      },
    },
    true
  );
};

// DELETE Course
export const useDeleteCourse = (id) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    `${API_URLS.GET_ALL_COURSES}/${id}`,
    "delete",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Course deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["courses"] });
      },
      onError: (err) => {
        toast.error(err.message || "Failed to delete course");
      },
    },
    true
  );
};

// ENROLL in Course - Handles both free and paid courses
export const useEnrollCourse = (courseId, onPaymentRequired, onDone) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.ENROLL_COURSE(courseId),
    "post",
    {
      onSuccess: (data) => {
        // Check if payment is required
        if (data.isPaid && data.order) {
          // Call the payment handler callback
          if (onPaymentRequired) {
            onPaymentRequired(data);
          }
          return;
        }

        // Free course - show success message
        toast.success(data.message || "Course enrolled successfully");
        queryClient.invalidateQueries({ queryKey: ["userCourses"] });
        queryClient.invalidateQueries({ queryKey: ["courses"] });
        queryClient.invalidateQueries({ queryKey: ["availableSlots", courseId] });
        onDone?.()
      },
      onError: (err) => {
        toast.error(err.message || "Failed to enroll in course");
      },
    },
    true
  );
};


export const useCloneCourse = (courseId, onDone) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.CLONE_COURSE(courseId),
    "post",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Course cloned successfully");
        queryClient.invalidateQueries({ queryKey: ["courses"] });
        onDone?.()
      },
      onError: (err) => {
        toast.error(err.message || "Failed to clone course");
      },
    },
    true
  );
};

// VERIFY PAYMENT and ENROLL
export const useVerifyPaymentAndEnroll = (onDone) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.ENROLL_COURSE_VERIFY_PAYMENT,
    "post",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Payment verified and enrolled successfully");
        queryClient.invalidateQueries({ queryKey: ["userCourses"] });
        queryClient.invalidateQueries({ queryKey: ["courses"] });
        queryClient.invalidateQueries({ queryKey: ["availableSlots"] });
        onDone?.()
      },
      onError: (err) => {
        toast.error(err.message || "Payment verification failed");
      },
    },
    true
  );
};