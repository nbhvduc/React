import { useCallback, useEffect, useRef, useState } from "react";
import { getAttendanceChartAPI } from "../userFetchAPI/attendanceChartAPI";
import type { AttendanceChartItem } from "../userFetchAPI/attendanceChartAPI";

export function useAttendanceYearChart(year: number) {
  const [dataChart, setDataChart] = useState<AttendanceChartItem[]>([]);
  const requestIdRef = useRef(0);

  const fetchYearChart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const result = await getAttendanceChartAPI(year);
      if (requestId === requestIdRef.current) {
        setDataChart(result.items);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.log(error);
      }
    }
  }, [year]);

  useEffect(() => {
    void fetchYearChart();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchYearChart]);

  return { dataChart };
}
