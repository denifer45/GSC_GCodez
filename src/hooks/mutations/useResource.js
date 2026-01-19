import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// GET ALL Resources
export const useGetAllResources = () =>
  useApiQuery(["resources"], API_URLS.GET_ALL_RESOURCE, {}, true);

// CREATE Resource
export const useCreateResource = () => {
  const queryClient = useQueryClient();

  return useApiMutation(API_URLS.CREATE_RESOURCE, "post", {
    onSuccess: (data) => {
      toast.success("Resource created successfully");
      queryClient.invalidateQueries({ queryKey: ["resources"] });
    },
  });
};

// UPDATE RESOURCE - Fixed
export const useUpdateResource = () => {
  const queryClient = useQueryClient();

  return useApiMutation(
    (data) => ({
      url: API_URLS.UPDATE_RESOURCE(data.id),
      method: "put",
      data: data.body,
    }),
    {
      onSuccess: () => {
        toast.success("Resource updated successfully");
        queryClient.invalidateQueries({ queryKey: ["resources"] });
      },
    }
  );
};

// DELETE RESOURCE - Fixed
export const useDeleteResource = () => {
  const queryClient = useQueryClient();

  return useApiMutation(
    (id) => ({
      url: API_URLS.DELETE_RESOURCE(id),
      method: "delete",
    }),
    {
      onSuccess: () => {
        toast.success("Resource deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["resources"] });
      },
    }
  );
};
