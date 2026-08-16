import { api } from "../../services/api";

export const loginRequest = (emailOrPhone: string, password: string) =>
  api.post("/auth/login", { emailOrPhone, password }).then((r) => r.data);

export const registerRequest = (data: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: "OWNER" | "TENANT";
}) => api.post("/auth/register", data).then((r) => r.data);
