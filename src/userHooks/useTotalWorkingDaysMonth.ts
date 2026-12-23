import { useCallback, useEffect, useRef, useState } from "react";
import { getTotalWorkingDaysAPI } from "../userFetchAPI/totalWorkingDaysAPI";

interface TotalWorking {
  total_work_day: number;
}

export function useTotalWorkingDaysMonth(year: number, month: number) {
  const [workingDays, setWorkingDays] = useState<TotalWorking | null>(null);
  const requestIdRef = useRef(0);

  const fetchWorkingDays = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const data = await getTotalWorkingDaysAPI(year, month);
      if (requestId === requestIdRef.current) {
        setWorkingDays(data);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.log(error);
      }
    }
  }, [year, month]);

  useEffect(() => {
    void fetchWorkingDays();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchWorkingDays]);

  return {
    workingDays,
  };
}
