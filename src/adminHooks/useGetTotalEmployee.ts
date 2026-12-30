import { useState, useEffect } from "react"
import { getTotalEmployeeAPI } from "../adminFetchAPI/getTotalEmployeeApi"

interface TotalEmployee {
  total_employee: number;
}

export function useGetTotalEmployee() {
  const [totalEmployee, setTotalEmployee] = useState<TotalEmployee | null>(null);
  useEffect(() => {
    let isActive = true;
    const fetchTotalEmployee = async () => {
      try {
          const data = await getTotalEmployeeAPI();
          if (!isActive) return;
          setTotalEmployee(data);
      } catch (error: unknown) {
          if (!isActive) return;
          console.log(error);
      }
    };
    void fetchTotalEmployee();
    return () => {
      isActive = false;
    };
  }, []);
  return { totalEmployee };



}
