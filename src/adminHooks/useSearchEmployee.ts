import { useEffect, useRef, useState } from "react";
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
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    setError(null);

    if (!keyword.trim()) {
      setEmployees([]);
      setIsLoading(false);
      return () => {
        requestIdRef.current += 1;
      };
    }

    setIsLoading(true);
    const timeoutId = window.setTimeout(() => {
      void SearchEmployee(keyword.trim())
        .then((data: unknown) => {
          if (requestId === requestIdRef.current) {
            setEmployees(parseEmployees(data));
          }
        })
        .catch((requestError: unknown) => {
          if (requestId === requestIdRef.current) {
            setEmployees([]);
            setError(
              requestError instanceof Error
                ? requestError.message
                : "社員検索に失敗しました",
            );
          }
        })
        .finally(() => {
          if (requestId === requestIdRef.current) {
            setIsLoading(false);
          }
        });
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      requestIdRef.current += 1;
    };
  }, [keyword]);

  return { employees, isLoading, error };
}
