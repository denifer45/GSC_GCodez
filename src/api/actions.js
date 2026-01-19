// actions.js
import { useMutation, useQuery } from "@tanstack/react-query";
import { http } from "./httpClient";
import { useAuthStore } from "../stores/authStore";

export const useApiQuery = (
    key,
    url,
    options = {},
    requiresAuth = false // New parameter to indicate if token is needed
) => {
    return useQuery({
        queryKey: key,
        queryFn: async () => {
            const config = {};

            if (requiresAuth) {
                const token = useAuthStore.getState().getToken();
                if (token) {
                    config.headers = {
                        Authorization: `Bearer ${token}`,
                        "ngrok-skip-browser-warning": "true"

                    };
                }
            }

            const response = await http.get(url, config);
            return response.data;
        },
        ...options,
    });
};

export const useApiMutation = (
    url,
    method,
    options = {},
    requiresAuth = false // New parameter to indicate if token is needed
) =>
    useMutation({
        async mutationFn(payload) {
            const config = {
                method,
                url,
                ...(payload !== undefined && { data: payload }),
            };

            if (requiresAuth) {
                const token = useAuthStore.getState().getToken();
                if (token) {
                    config.headers = {
                        ...config.headers,
                        Authorization: `Bearer ${token}`,
                        "ngrok-skip-browser-warning": "true"
                    };
                }
            }

            try {
                const { data } = await http.request(config);
                return data;
            } catch (err) {
                // Throw the original error so hooks can check err.response.status (e.g. 409)
                throw err;
            }
        },
        ...options,
    });