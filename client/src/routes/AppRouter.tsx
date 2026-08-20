import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import OwnerLayout from "../components/layout/OwnerLayout";
import RoomsListPage from "../features/rooms/RoomsListPage";
import RoomFormPage from "../features/rooms/RoomFormPage";
import TenantPortalPage from "../features/tenant/TenantPortalPage";
import { useAuth } from "../context/useAuth";
import type { ReactNode } from "react";

function RequireOwner({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "TENANT") return <Navigate to="/tenant" replace />;
  return children;
}

function RequireTenant({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/tenant"
          element={
            <RequireTenant>
              <TenantPortalPage />
            </RequireTenant>
          }
        />
        <Route
          path="/owner"
          element={
            <RequireOwner>
              <OwnerLayout />
            </RequireOwner>
          }
        >
          <Route
            path="dashboard"
            element={<div>Dashboard (module tiếp theo)</div>}
          />
          <Route path="rooms" element={<RoomsListPage />} />
          <Route path="rooms/new" element={<RoomFormPage />} />
          <Route path="rooms/:id/edit" element={<RoomFormPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
