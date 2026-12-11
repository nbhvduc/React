import { useState, useEffect } from "react"
import { useCallback, useRef } from "react"
import { getTotalEmployeeAPI } from "../adminFetchAPI/getTotalEmployeeApi"

interface TotalEmployee {
  total_employee: number;
}

export function useGetTotalEmployee() {
  const [totalEmployee, setTotalEmployee] = useState<TotalEmployee | null>(null);
  const requestIdRef = useRef(0);

  const fetchTotalEmployee = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      const data = await getTotalEmployeeAPI();
      if (requestId === requestIdRef.current) {
        setTotalEmployee(data);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.log(error);
      }
    }
  }, []);
  useEffect(() => {
    void fetchTotalEmployee();
    return () => { requestIdRef.current += 1; };
  }, [fetchTotalEmployee]);
  return { totalEmployee };



}
