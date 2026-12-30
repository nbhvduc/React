import { useEffect, useState } from "react";
import {
  getSalaryDetailAPI,
  type SalaryInfo,
} from "../userFetchAPI/salaryDetailAPI";

export function useGetSalaryEmployee(year: number, month: number) {
  const [salaryResult, setSalaryResult] = useState<{
    year: number;
    month: number;
    data: SalaryInfo;
  } | null>(null);
  useEffect(() => {
    let isActive = true;
    setSalaryResult(null);
    const fetchSalary = async () => {
      try {
        const data = await getSalaryDetailAPI(year, month);
        if (!isActive) return;
        setSalaryResult({ year, month, data });
      } catch (error: unknown) {
        if (!isActive) return;
        console.error("Failed to fetch salary information", error);
      }
    };
    void fetchSalary();
    return () => {
      isActive = false;
    };
  }, [year, month]);

  const SalaryInfo =
    salaryResult?.year === year && salaryResult.month === month
      ? salaryResult.data
      : null;

  return { SalaryInfo };
}
