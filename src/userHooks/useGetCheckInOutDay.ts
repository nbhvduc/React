import { getCheckInOutDayAPI } from "../userFetchAPI/checkInOutDayAPI";
import { useCallback, useEffect, useRef, useState } from "react";

interface WorkTime {
  work_date: string;
  check_in: number | null;
  check_out: number | null;
  worked_minutes: number | null;
}

export function useGetCheckInOutDay() {
  const [data, setData] = useState<WorkTime | null>(null);
  const requestIdRef = useRef(0);

  const WorkTimeMonth = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const result = await getCheckInOutDayAPI();
      if (requestId === requestIdRef.current) {
        setData(result);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.log(error);
      }
    }
  }, []);

  useEffect(() => {
    void WorkTimeMonth();

    return () => {
      requestIdRef.current += 1;
    };
  }, [WorkTimeMonth]);

  return {
    data,
    WorkTimeMonth,
  };
}
