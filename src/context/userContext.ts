import { createContext } from "react";

export type User = {
  id: number;
  email: string;
  role: "user" | "manager" | "admin";
  name: string;
  employee_code: string;
  is_active: boolean;
};

export type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  authError: string | null;
};

export const UserContext = createContext<UserContextType | null>(null);
