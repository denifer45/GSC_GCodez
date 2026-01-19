import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
import { http } from "../../api/httpClient";

const SESSION_CHECK_INTERVAL = 10000; // 10 sec

const SessionHeartbeat = () => {
    const location = useLocation();
    const { isAuthenticated, hasRole } = useAuthStore();

    const isStudent = hasRole("Student");
    const isStudentRoute = location.pathname.startsWith("/student");

    useEffect(() => {
        // 🔒 Only for student dashboard routes
        if (!isAuthenticated() || !isStudent || !isStudentRoute) return;

        const checkSession = async () => {
            try {
                await http.get("auth/session");
            } catch (e) {
                // handled by interceptor
            }
        };

        const interval = setInterval(checkSession, SESSION_CHECK_INTERVAL);
        return () => clearInterval(interval);
    }, [isAuthenticated, isStudent, isStudentRoute]);

    return null;
};

export default SessionHeartbeat;
