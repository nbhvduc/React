import { useCallback, useEffect, useState } from "react";
import { SearchEmployee } from "../adminFetchAPI/searchEmployee";

export type EmployeeSearchResult = Record<string, unknown>;

function isRecord(value: unknown): value is EmployeeSearchResult {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseEmployees(value: unknown): EmployeeSearchResult[] {
  if (Array.isArray(value) && value.every(isRecord)) {
    return value;
  }

  if (isRecord(value)) {
    for (const key of ["employees", "results", "data", "items", "employee"]) {
      const items = value[key];
      if (Array.isArray(items) && items.every(isRecord)) {
        return items;
      }
    }
  }

  throw new Error("社員検索の応答を読み取れませんでした");
}

export function useSearchEmployee(keyword: string) {
  const [employees, setEmployees] = useState<EmployeeSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const refetch = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let isActive = true;
    setError(null);

    if (!keyword.trim()) {
      setEmployees([]);
      setIsLoading(false);
      return () => {
        isActive = false;
      };
    }

    setIsLoading(true);
    const timeoutId = window.setTimeout(() => {
      const searchEmployees = async () => {
        try {
          const data: unknown = await SearchEmployee(keyword.trim());
          if (!isActive) return;
          setEmployees(parseEmployees(data));
        } catch (requestError: unknown) {
          if (!isActive) return;
          setEmployees([]);
          setError(
            requestError instanceof Error
              ? requestError.message
              : "社員検索に失敗しました",
          );
        } finally {
          if (isActive) {
            setIsLoading(false);
          }
        }
      };
      void searchEmployees();
    }, 180);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [keyword, refreshKey]);

  return { employees, isLoading, error, refetch };
}
