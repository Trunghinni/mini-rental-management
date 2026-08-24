import { api } from "../../services/api";

export interface SettingsResponse {
  list: { id: string; key: string; value: string; updatedAt: string }[];
  map: Record<string, string>;
}

export const listSettings = () =>
  api.get<SettingsResponse>("/settings").then((r) => r.data);

export const getSetting = (key: string) =>
  api.get<{ key: string; value: string | null }>(`/settings/${key}`).then((r) => r.data);

export const upsertSetting = (key: string, value: string) =>
  api.put(`/settings/${key}`, { value }).then((r) => r.data);

export const bulkUpsertSettings = (entries: Record<string, string>) =>
  api.post("/settings/bulk", entries).then((r) => r.data);
