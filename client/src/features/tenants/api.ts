import { api } from "../../services/api";
import type { Tenant } from "./types";

export const listTenants = (params?: { search?: string }) =>
  api.get<Tenant[]>("/tenants", { params }).then((r) => r.data);
export const getTenant = (id: string) =>
  api.get<Tenant>(`/tenants/${id}`).then((r) => r.data);
export const createTenant = (data: Partial<Tenant>) =>
  api.post("/tenants", data).then((r) => r.data);
export const updateTenant = (id: string, data: Partial<Tenant>) =>
  api.put(`/tenants/${id}`, data).then((r) => r.data);
export const deleteTenant = (id: string) => api.delete(`/tenants/${id}`);
