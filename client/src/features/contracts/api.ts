import { api } from "../../services/api";
import type { Contract } from "./types";

export const listContracts = (params?: {
  status?: string;
  roomId?: string;
  tenantId?: string;
  search?: string;
}) => api.get<Contract[]>("/contracts", { params }).then((r) => r.data);

export const getContract = (id: string) =>
  api.get<Contract>(`/contracts/${id}`).then((r) => r.data);

export const createContract = (data: Partial<Contract>) =>
  api.post<Contract>("/contracts", data).then((r) => r.data);

export const updateContract = (id: string, data: Partial<Contract>) =>
  api.put<Contract>(`/contracts/${id}`, data).then((r) => r.data);

export const terminateContract = (id: string) =>
  api.post<Contract>(`/contracts/${id}/terminate`, {}).then((r) => r.data);
