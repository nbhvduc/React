import { useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { UserContext } from "./userContext";
import type { User, UserContextType } from "./userContext";
import { getLoggedInUserAPI } from "../userFetchAPI/authAPI";

type UserProviderProps = {
  children: ReactNode;
};

export function UserProvider({ children }: UserProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(localStorage.getItem("jwt")),
  );
  const [authError, setAuthError] = useState<string | null>(null);

  const updateUser = useCallback((nextUser: User | null) => {
    setUser(nextUser);
    setAuthError(null);
  }, []);

  useEffect(() => {
    const accessToken = localStorage.getItem("jwt");
    if (!accessToken) {
      setIsLoading(false);
      return;
    }

    let isActive = true;
    const restoreUser = async () => {
      try {
        const userDetails = await getLoggedInUserAPI(accessToken);
        if (!isActive || localStorage.getItem("jwt") !== accessToken) return;

        if (!userDetails) {
          localStorage.removeItem("jwt");
          setUser(null);
          return;
        }

        setUser({
          id: userDetails.id ?? 0,
          email: userDetails.email ?? "",
          role: userDetails.role ?? "user",
          name: userDetails.name ?? "",
          employee_code: userDetails.employee_code ?? "",
          is_active: userDetails.is_active ?? true,
        });
        setAuthError(null);
      } catch (error: unknown) {
        if (!isActive || localStorage.getItem("jwt") !== accessToken) return;
        setAuthError(
          error instanceof Error
            ? error.message
            : "ログイン状態を確認できませんでした",
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void restoreUser();
    return () => {
      isActive = false;
    };
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser: updateUser,
        isLoading,
        authError,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextType {
  const context = useContext(UserContext);

  if (context === null) {
    throw new Error("useUser must be used inside UserProvider");
  }

  return context;
}
