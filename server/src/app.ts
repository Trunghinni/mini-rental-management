import express from "express";
import cors from "cors";
import path from "path";
import authRoutes from "./modules/auth/auth.routes";
import roomsRoutes from "./modules/rooms/rooms.routes";
import tenantsRoutes from "./modules/tenants/tenants.routes";
import contractsRoutes from "./modules/contracts/contracts.routes";
import utilitiesRoutes from "./modules/utilities/utilities.routes";
import invoicesRoutes from "./modules/invoices/invoices.routes";
import tenantPortalRoutes from "./modules/tenant-portal/tenant-portal.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import repairsRoutes from "./modules/repairs/repairs.routes";
import paymentsRoutes from "./modules/payments/payments.routes";
import settingsRoutes from "./modules/settings/settings.routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomsRoutes);
app.use("/api/tenants", tenantsRoutes);
app.use("/api/contracts", contractsRoutes);
app.use("/api/utilities", utilitiesRoutes);
app.use("/api/invoices", invoicesRoutes);
app.use("/api/tenant-portal", tenantPortalRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/repairs", repairsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/settings", settingsRoutes);

app.use(errorHandler);

export default app;
