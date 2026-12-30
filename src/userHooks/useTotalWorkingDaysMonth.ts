import { useEffect, useState } from "react";
import { getTotalWorkingDaysAPI } from "../userFetchAPI/totalWorkingDaysAPI";

interface TotalWorking {
  total_work_day: number;
}

export function useTotalWorkingDaysMonth(year: number, month: number) {
  const [workingDays, setWorkingDays] = useState<TotalWorking | null>(null);
  useEffect(() => {
    let isActive = true;
    const fetchWorkingDays = async () => {
      try {
        const data = await getTotalWorkingDaysAPI(year, month);
        if (!isActive) return;
        setWorkingDays(data);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log(error);
      }
    };
    void fetchWorkingDays();
    return () => {
      isActive = false;
    };
  }, [year, month]);

  return {
    workingDays,
  };
}
