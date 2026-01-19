// src/hooks/mutations/useMembership.js
import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// GET ALL Memberships
export const useGetAllMemberships = () =>
    useApiQuery(["memberships"], API_URLS.GET_ALL_MEMBERSHIPS, {}, true);

// GET Membership by ID
export const useGetMembershipById = (id) =>
    useApiQuery(
        ["membership", id],
        `${API_URLS.GET_ALL_MEMBERSHIPS}/${id}`,
        {},
        !!id
    );

// GET User Subscribed Memberships
export const useGetUserMemberships = (userId) =>
    useApiQuery(
        ["userMemberships", userId],
        API_URLS.GET_USER_MEMBERSHIPS(userId),
        {},
        !!userId
    );

// CREATE Membership (Admin)
export const useCreateMembership = () => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.CREATE_MEMBERSHIP,
        "post",
        {
            onSuccess: (data) => {
                toast.success(data.message || "Membership created successfully");
                queryClient.invalidateQueries({ queryKey: ["memberships"] });
            },
            onError: (err) => {
                toast.error(err.message || "Failed to create membership");
            },
        },
        true
    );
};

// SUBSCRIBE to Membership - Handles payment
export const useSubscribeMembership = (
    membershipId,
    onPaymentRequired,
    onDone
) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.SUBSCRIBE_MEMBERSHIP(membershipId),
        "post",
        {
            onSuccess: (data) => {
                // Payment is always required for memberships
                if (data.order) {
                    // Call the payment handler callback
                    if (onPaymentRequired) {
                        onPaymentRequired(data);
                    }
                    return;
                }

                // In case of any other success scenario
                toast.success(data.message || "Membership subscribed successfully");
                queryClient.invalidateQueries({ queryKey: ["userMemberships"] });
                queryClient.invalidateQueries({ queryKey: ["memberships"] });
                onDone?.();
            },
            onError: (err) => {
                toast.error(err.message || "Failed to subscribe to membership");
                onDone?.();
            },
        },
        true
    );
};

// VERIFY PAYMENT and COMPLETE SUBSCRIPTION
export const useVerifyMembershipPayment = (onDone) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.VERIFY_MEMBERSHIP_PAYMENT,
        "post",
        {
            onSuccess: (data) => {
                toast.success(
                    data.message || "Payment verified and membership activated successfully"
                );
                queryClient.invalidateQueries({ queryKey: ["userMemberships"] });
                queryClient.invalidateQueries({ queryKey: ["memberships"] });
                onDone?.();
            },
            onError: (err) => {
                toast.error(err.message || "Payment verification failed");
                onDone?.();
            },
        },
        true
    );
};