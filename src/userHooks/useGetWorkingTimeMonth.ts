import { getWorkingTimeMonthAPI } from "../userFetchAPI/workingTimeMonthAPI";
import { useEffect, useState } from "react";

interface WorkingTimeMonth {
  total_work_times: number;
  total_over_time: number;
}

export function useGetWorkingTimeMonth(year: number, month: number) {
  const [totalTime, setTotalTime] = useState<WorkingTimeMonth | null>(null);
  useEffect(() => {
    let isActive = true;
    const fetchTotalWorkingTime = async () => {
      try {
        const data = await getWorkingTimeMonthAPI(year, month);
        if (!isActive) return;
        setTotalTime(data);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log(error);
      }
    };
    void fetchTotalWorkingTime();
    return () => {
      isActive = false;
    };
  }, [year, month]);

  return {
    totalTime,
  };
}
