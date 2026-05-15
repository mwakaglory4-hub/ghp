import { Navigate } from "react-router-dom";

// ============================================================
// ProtectedRoute — Inazuia pages bila login
// Matumizi:
//   <Route path="/admin/dashboard" element={
//     <ProtectedRoute role="admin">
//       <AdminDashboard />
//     </ProtectedRoute>
//   } />
// ============================================================

export default function ProtectedRoute({ children, role }) {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    // Kama hana token — rudi login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Kama role imewekwa — angalia kama inalingana
    if (role && user.role !== role) {
        // Redirect kulingana na role yake halisi
        const redirectMap = {
            admin: "/admin/dashboard",
            coordinator: "/coordinator/dashboard",
            medical_officer: "/medical/dashboard",
        };
        return <Navigate to={redirectMap[user.role] || "/login"} replace />;
    }

    return children;
}