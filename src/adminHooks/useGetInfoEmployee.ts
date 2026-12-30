import { useCallback, useEffect, useState } from "react";
import { getInForEmployee } from "../adminFetchAPI/getInforEmployee";

export interface EmployeeInfo extends Record<string, unknown> {
  id: number | string;
  email: string | null;
  role: string | null;
  name: string | null;
  employee_code: string | null;
  birthday: string | null;
  phone: string | null;
  salary_type: string | null;
  base_salary: number | string | null;
  allowance: number | string | null;
  overtime_pay: number | string | null;
  night_pay: number | string | null;
  holiday_pay: number | string | null;
  role_label: string | null;
  salary_type_label: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseEmployeeInfo(value: unknown): EmployeeInfo {
  if (!isRecord(value)) {
    throw new Error("社員詳細の応答を読み取れませんでした");
  }

  const nullableString = (key: string): string | null =>
    typeof value[key] === "string" ? value[key] as string : null;
  const nullableNumberOrString = (key: string): number | string | null => {
    const item = value[key];
    return typeof item === "number" || typeof item === "string" ? item : null;
  };
  const id = value.id;

  return {
    ...value,
    id: typeof id === "number" || typeof id === "string" ? id : 0,
    email: nullableString("email"),
    role: nullableString("role"),
    name: nullableString("name"),
    employee_code: nullableString("employee_code"),
    birthday: nullableString("birthday"),
    phone: nullableString("phone"),
    salary_type: nullableString("salary_type"),
    base_salary: nullableNumberOrString("base_salary"),
    allowance: nullableNumberOrString("allowance"),
    overtime_pay: nullableNumberOrString("overtime_pay"),
    night_pay: nullableNumberOrString("night_pay"),
    holiday_pay: nullableNumberOrString("holiday_pay"),
    role_label: nullableString("role_label"),
    salary_type_label: nullableString("salary_type_label"),
  };
}

function parseEmployeeInfoList(value: unknown): EmployeeInfo[] {
  if (Array.isArray(value)) {
    return value.map(parseEmployeeInfo);
  }

  if (isRecord(value)) {
    for (const key of ["employees", "results", "data", "items"]) {
      const items = value[key];
      if (Array.isArray(items)) {
        return items.map(parseEmployeeInfo);
      }
    }
    return [parseEmployeeInfo(value)];
  }

  throw new Error("社員詳細の応答を読み取れませんでした");
}

export function useGetInfoEmployee() {
  const [employees, setEmployees] = useState<EmployeeInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const refetch = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setError(null);

    const fetchEmployeeInfo = async () => {
      try {
        const data: unknown = await getInForEmployee();
        if (!isActive) return;
        setEmployees(parseEmployeeInfoList(data));
      } catch (requestError: unknown) {
        if (!isActive) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "社員詳細の取得に失敗しました",
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchEmployeeInfo();
    return () => {
      isActive = false;
    };
  }, [refreshKey]);

  return { employees, isLoading, error, refetch };
}
