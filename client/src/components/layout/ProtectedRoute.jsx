import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingState } from "../ui/LoadingState.jsx";
import { DUMMY_USER } from "../../assets/assets.js";

export function ProtectedRoute() {
    const { user, loading } = { user: DUMMY_USER, loading: false };
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-950">
                <LoadingState message="Checking session..." />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
}
