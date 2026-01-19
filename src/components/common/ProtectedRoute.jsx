// components/common/ProtectedRoute.jsx
import { useEffect, useState } from "react";
import { useAuthStore } from "../../stores/authStore";

const ProtectedRoute = ({ children, requiredRole }) => {
    const { isAuthenticated, hasRole, redirectToAuth, user } = useAuthStore();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkAuth = () => {
            if (!isAuthenticated()) {
                // Redirect to auth if not authenticated
                redirectToAuth();
                return;
            }

            if (requiredRole && !hasRole(requiredRole)) {
                console.log("Unauthorized access attempt");
                // You can redirect to home or show an error message
                // window.location.href = "/";
            }

            setIsChecking(false);
        };

        checkAuth();
    }, [isAuthenticated, requiredRole, hasRole, redirectToAuth]);

    // Show loading while checking authentication
    if (isChecking) {
        return (
            <div className="flex justify-center items-center min-h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
            </div>
        );
    }

    // Show loading or nothing while redirecting
    if (!isAuthenticated()) {
        return (
            <div className="flex justify-center items-center min-h-64">
                <p>Redirecting to login...</p>
            </div>
        );
    }

    // Check role if required
    if (requiredRole && !hasRole(requiredRole)) {
        return (
            <div className="flex flex-col justify-center items-center min-h-64 p-4">
                <div className="text-red-500 text-lg font-semibold mb-2">
                    Access Denied
                </div>
                <p className="text-gray-600 text-center">
                    You don't have permission to access this page.
                </p>
                <button
                    onClick={() => (window.location.href = "/")}
                    className="mt-4 px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
                >
                    Go to Home
                </button>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
