// src/hooks/mutations/useStudent.js
import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// GET ALL Students
export const useGetAllStudents = () =>
  useApiQuery(["students"], API_URLS.GET_ALL_STUDENTS, {}, true);

// GET Student by ID
export const useGetStudentById = (id) =>
  useApiQuery(["student", id], API_URLS.GET_ALL_STUDENTBYID(id), {}, true);

// CREATE Student
export const useCreateStudent = (onDone) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.CREATE_STUDENT,
    "post",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Student created successfully");
        queryClient.invalidateQueries({ queryKey: ["students"] });
        onDone?.();
      },
      onError: (err) => {
        toast.error(err.message || "Something went wrong");
      },
    },
    true
  );
};

// UPDATE Student
export const useUpdateStudent = (id, onDone) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.UPDATE_STUDENT(id),
    "put",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Student updated successfully");
        queryClient.invalidateQueries({ queryKey: ["students"] });
        onDone?.();
      },
      onError: (err) => {
        toast.error(err.message || "Something went wrong");
      },
    },
    true
  );
};

// DELETE Student
export const useDeleteStudent = (id) => {
  const queryClient = useQueryClient();

  return useApiMutation(
    API_URLS.DELETE_STUDENT(id),
    "delete",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Student deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["students"] });
      },
      onError: (err) => {
        toast.error(err.message || "Something went wrong");
      },
    },
    true
  );
};
