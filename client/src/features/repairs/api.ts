import { api } from "../../services/api";
export type Repair = { id: string; title: string; category: string; priority: string; status: "PENDING" | "IN_PROGRESS" | "DONE"; createdAt: string; room: { id: string; roomNumber: string }; tenant?: { fullName: string } };
export const listRepairs = (params?: { status?: string }) => api.get<Repair[]>("/repairs", { params }).then((r) => r.data);
export const updateRepair = (id: string, data: Partial<Repair>) => api.put(`/repairs/${id}`, data).then((r) => r.data);
export const listMyRepairs = () => api.get<Repair[]>("/repairs/my").then((r) => r.data);
export const createMyRepair = (data: { roomId: string; title: string; category: string; description?: string; priority?: string }) => api.post("/repairs/my", data).then((r) => r.data);
