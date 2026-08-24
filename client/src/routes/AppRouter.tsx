import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../context/useAuth";
import OwnerLayout from "../components/layout/OwnerLayout";
import TenantLayout from "../components/layout/TenantLayout";

// Auth
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import ForgotPasswordPage from "../features/auth/ForgotPasswordPage";

// Profile (shared)
import ProfilePage from "../features/profile/ProfilePage";

// Owner pages
import DashboardPage from "../features/dashboard/DashboardPage";
import RoomsListPage from "../features/rooms/RoomsListPage";
import RoomFormPage from "../features/rooms/RoomFormPage";
import RoomDetailPage from "../features/rooms/RoomDetailPage";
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
import RepairsListPage from "../features/repairs/RepairsListPage";
import NotificationsPage from "../features/notifications/NotificationsPage";
import PaymentResultPage from "../features/payments/PaymentResultPage";
import VnpayReturnPage from "../features/payments/VnpayReturnPage";
import SettingsPage from "../features/settings/SettingsPage";

// Tenant portal pages
import TenantHomePage from "../features/tenant/TenantHomePage";
import TenantInvoicesPage from "../features/tenant/TenantInvoicesPage";
import TenantContractPage from "../features/tenant/TenantContractPage";
import TenantRepairsPage from "../features/tenant/TenantRepairsPage";
import TenantUtilitiesPage from "../features/tenant/TenantUtilitiesPage";
import TenantPaymentResultPage from "../features/tenant/TenantPaymentResultPage";

function RequireOwner({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "TENANT" ? <Navigate to="/tenant" replace /> : <>{children}</>;
}

function RequireTenant({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role !== "TENANT" ? <Navigate to="/owner/dashboard" replace /> : <>{children}</>;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Tenant Portal */}
        <Route
          path="/tenant"
          element={
            <RequireTenant>
              <TenantLayout />
            </RequireTenant>
          }
        >
          <Route index element={<TenantHomePage />} />
          <Route path="invoices" element={<TenantInvoicesPage />} />
          <Route path="contract" element={<TenantContractPage />} />
          <Route path="repairs" element={<TenantRepairsPage />} />
          <Route path="utilities" element={<TenantUtilitiesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="payment-result" element={<TenantPaymentResultPage />} />
        </Route>

        {/* Owner Dashboard */}
        <Route
          path="/owner"
          element={
            <RequireOwner>
              <OwnerLayout />
            </RequireOwner>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="rooms" element={<RoomsListPage />} />
          <Route path="rooms/new" element={<RoomFormPage />} />
          <Route path="rooms/:id/edit" element={<RoomFormPage />} />
          <Route path="rooms/:id" element={<RoomDetailPage />} />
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
          <Route path="payments/result" element={<PaymentResultPage />} />
          <Route path="payments/vnpay-return" element={<VnpayReturnPage />} />
          <Route path="repairs" element={<RepairsListPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
