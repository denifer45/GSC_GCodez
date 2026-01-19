// src/hooks/mutations/useMembership.js
import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// GET ALL Memberships
export const useGetAllKyc = () =>
    useApiQuery(["kyc-all"], API_URLS.GET_ALL_KYC, {}, true);



export const useGetUserKyc = (id) =>
    useApiQuery(["kyc"], API_URLS.GET_USER_KYC(id), {}, true);


export const useUploadKyc = () => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.UPLOAD_KYC,
        "post",
        {
            onSuccess: (data) => {
                toast.success(data.message || "Document or KYC uploaded successfully");
                queryClient.invalidateQueries({ queryKey: ["kyc"] });
            },
            onError: (err) => {
                toast.error(err.message || "Failed to create course");
            },
        },
        true
    );
};



export const useUpdateStatus = (id) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.UPDATE_STATUS_KYC(id),
        "put",
        {
            onSuccess: (data) => {
                toast.success(data.message || "KYC updated successfully");
                queryClient.invalidateQueries({ queryKey: ["kyc"] });
            },
            onError: (err) => {
                toast.error(err.message || "Failed to update KYC");
            },
        },
        true
    );

};