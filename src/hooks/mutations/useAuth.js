import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { useAuthStore } from "../../stores/authStore";
import { toast } from "react-hot-toast";
import { http } from "../../api/httpClient";

// Login mutation
export const useLogin = (onSuccessCallback) => {
    return useApiMutation(
        API_URLS.LOGIN,
        "post",
        {
            onSuccess: (data) => {
                toast.success(data.message || "OTP sent successfully");
                if (onSuccessCallback) onSuccessCallback(data);
            },
            onError: (err) => {
                // Use the actual error message from backend
                const errorMessage = err.response?.data?.message || err.message || "Failed to send OTP";
                toast.error(errorMessage);
            }
        }
    );
};

// Register mutation
export const useRegister = (onSuccessCallback) => {
    return useApiMutation(
        API_URLS.REGISTER,
        "post",
        {
            onSuccess: (data) => {
                toast.success(data.message || "OTP sent successfully");
                if (onSuccessCallback) onSuccessCallback(data);
            },
            onError: (err) => {
                // Use the actual error message from backend
                const errorMessage = err.response?.data?.message || err.message || "Registration failed";
                toast.error(errorMessage);
            }
        }
    );
};

export const useVerifyOtp = (onSuccessCallback, onErrorCallback) => {
    const setAuth = useAuthStore((state) => state.setAuth);

    return useApiMutation(
        API_URLS.VERIFY_OTP,
        "post",
        {
            onSuccess: (data) => {
                setAuth(data.token, data.user);
                toast.success(data.message || "Verification successful");
                if (onSuccessCallback) onSuccessCallback(data);
            },
            onError: (err) => {
                if (onErrorCallback) {
                    onErrorCallback(err);
                    return;
                }
                // Use the actual error message from backend
                const errorMessage = err.response?.data?.message || err.message || "OTP verification failed";
                toast.error(errorMessage);
            }
        }
    );
};

// Force Login mutation
export const useForceLogin = (onSuccessCallback) => {
    const setAuth = useAuthStore((state) => state.setAuth);

    return useApiMutation(
        API_URLS.FORCE_LOGIN,
        "post",
        {
            onSuccess: (data) => {
                setAuth(data.token, data.user);
                toast.success(data.message || "Logged in successfully");
                if (onSuccessCallback) onSuccessCallback(data);
            },
            onError: (err) => {
                const errorMessage = err.response?.data?.message || err.message || "Force login failed";
                toast.error(errorMessage);
            }
        }
    );
};

// Logout function
export const useLogout = (onSuccessCallback) => {
    const clearAuth = useAuthStore((state) => state.clearAuth);

    return useApiMutation(
        API_URLS.LOGOUT,  // Make sure this is defined in API_URLS
        "post",
        {
            onSuccess: (data) => {
                // Clear all client-side storage

                console.log("Logged out successfully");
                clearAuth();
                localStorage.clear();
                sessionStorage.clear();
                

                // Clear axios default headers
                if (http.defaults.headers.common['Authorization']) {
                    delete http.defaults.headers.common['Authorization'];
                }

                toast.success(data.message || "Logged out successfully");

                // Call callback if provided
                if (onSuccessCallback) onSuccessCallback(data);

                // Redirect to login
                window.location.href = '/login';
            },
            onError: (err) => {
                console.error("Logout API failed", err);

                // Even if API fails, clear client-side storage
                clearAuth();
                localStorage.clear();
                sessionStorage.clear();

                // Clear axios default headers
                if (http.defaults.headers.common['Authorization']) {
                    delete http.defaults.headers.common['Authorization'];
                }

                toast.success("Logged out successfully");
                window.location.href = '/login';
            }
        }
    );
};

// Get current user
export const useGetCurrentUser = () => {
    return useApiQuery(
        ["currentUser"],
        API_URLS.getCurrentUser,
        {
            enabled: useAuthStore.getState().isAuthenticated(),
            onError: (err) => {
                const errorMessage = err.response?.data?.message || err.message || "Authentication failed";
                toast.error(errorMessage);
                useAuthStore.getState().clearAuth();
            }
        },
        true // requiresAuth = true
    );
};