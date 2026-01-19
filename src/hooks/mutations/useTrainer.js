import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

export const useGetAllTrainers = () => useApiQuery(
    ["trainers"],
    API_URLS.GET_ALL_TRAINERS,
    {},
    true
);

export const useGetTrainerById = (id) => useApiQuery(
    ["trainer", id],
    API_URLS.GET_ALL_TRAINERBYID(id),
    {},
    true
);

export const useCreateTrainer = (onDone) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.CREATE_TRAINER,
        "post",
        {
            onSuccess: (data) => {
                toast.success(data.message || "Trainer created successfully");
                queryClient.invalidateQueries({ queryKey: ["trainers"] });
                onDone?.();
            },
            onError: (err) => {
                toast.error(err.message || "Something went wrong");
            },
        },
        true
    )

} ;
export const useUpdateTrainer = (id, onDone) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.UPDATE_TRAINER(id),
        "put",
        {
            onSuccess: (data) => {
                toast.success(data.message || "Trainer updated successfully");
                queryClient.invalidateQueries({ queryKey: ["trainers"] });
                onDone?.();
            },
            onError: (err) => {
                toast.error(err.message || "Something went wrong");
            },
        },
        true
    );
};

export const useDeleteTrainer = (id) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.DELETE_TRAINER(id),
        "delete",
        {
            onSuccess: (data) => {
                toast.success(data.message || "Trainer deleted successfully");
                queryClient.invalidateQueries({ queryKey: ["trainers"] });
            },
            onError: (err) => {
                toast.error(err.message || "Something went wrong");
            },
        },
        true
    );
};