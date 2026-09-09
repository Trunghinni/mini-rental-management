import { api } from "../../services/api";
import type { Room } from "./types";

export const listRooms = (params?: { search?: string; status?: string }) =>
  api.get<Room[]>("/rooms", { params }).then((r) => r.data);
export const getRoom = (id: string) =>
  api.get<Room>(`/rooms/${id}`).then((r) => r.data);
export const createRoom = (data: Partial<Room>) =>
  api.post("/rooms", data).then((r) => r.data);
export const updateRoom = (id: string, data: Partial<Room>) =>
  api.put(`/rooms/${id}`, data).then((r) => r.data);
export const uploadRoomImage = (file: File) => {
  const formData = new FormData();
  formData.append("image", file);
  return api.post<{ url: string }>("/rooms/upload-image", formData).then((r) => r.data);
};
export const deleteRoom = (id: string) => api.delete(`/rooms/${id}`);
