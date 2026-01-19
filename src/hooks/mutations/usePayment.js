// src/hooks/mutations/useMembership.js
import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// GET ALL Memberships
export const useGetALlPayments = () =>
    useApiQuery(["payments"], API_URLS.GET_ALL_PAYMENTS, {}, true);
