import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import OwnerLayout from "../components/layout/OwnerLayout";
import RoomsListPage from "../features/rooms/RoomsListPage";
import RoomFormPage from "../features/rooms/RoomFormPage";
import TenantsListPage from "../features/tenants/TenantsListPage";
import TenantFormPage from "../features/tenants/TenantFormPage";
import ContractsListPage from "../features/contracts/ContractsListPage";
import ContractFormPage from "../features/contracts/ContractFormPage";
import ContractDetailPage from "../features/contracts/ContractDetailPage";
import UtilitiesListPage from "../features/utilities/UtilitiesListPage";
import MeterReadingFormPage from "../features/utilities/MeterReadingFormPage";
import BulkMeterReadingPage from "../features/utilities/BulkMeterReadingPage";
import InvoicesListPage from "../features/invoices/InvoicesListPage";
import InvoiceDetailPage from "../features/invoices/InvoiceDetailPage";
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

          <Route path="tenants" element={<TenantsListPage />} />
          <Route path="tenants/new" element={<TenantFormPage />} />
          <Route path="tenants/:id/edit" element={<TenantFormPage />} />

          <Route path="contracts" element={<ContractsListPage />} />
          <Route path="contracts/new" element={<ContractFormPage />} />
          <Route path="contracts/:id" element={<ContractDetailPage />} />

          <Route path="utilities" element={<UtilitiesListPage />} />
          <Route path="utilities/new" element={<MeterReadingFormPage />} />
          <Route path="utilities/:id/edit" element={<MeterReadingFormPage />} />
          <Route path="utilities/bulk" element={<BulkMeterReadingPage />} />

          <Route path="invoices" element={<InvoicesListPage />} />
          <Route path="invoices/:id" element={<InvoiceDetailPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
