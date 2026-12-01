/**
 * RoleRoute — guards routes by user role.
 * Usage:
 *   <RoleRoute allowedRoles={["ADMIN"]} />
 *   <RoleRoute allowedRoles={["DELIVERY"]} />
 *
 * Behavior:
 *   - If not authenticated → redirect to /login
 *   - If authenticated but wrong role → redirect to /home (access denied)
 *   - If correct role → render <Outlet />
 */

import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function RoleRoute({ allowedRoles }) {
    const { user, isLoading } = useContext(AuthContext);
    const location = useLocation();

    if (isLoading) {
        return <p style={{ padding: "32px", textAlign: "center" }}>Checking your session...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (!allowedRoles.includes(user.role)) {
        // Wrong role — redirect to home; don't expose the page at all
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
}

export default RoleRoute;
