import { createContext } from "react";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: "OWNER" | "STAFF" | "TENANT";
}

export interface AuthContextValue {
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
