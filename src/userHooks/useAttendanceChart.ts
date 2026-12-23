import { useCallback, useEffect, useRef, useState } from "react";
import { getAttendanceChartAPI } from "../userFetchAPI/attendanceChartAPI";
import type { AttendanceChartItem } from "../userFetchAPI/attendanceChartAPI";

export function useAttendanceChartFetch(year: number) {
  const [dataChart, setDataChart] = useState<AttendanceChartItem[]>([]);
  const requestIdRef = useRef(0);

  const fetchAttendanceChart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const data = await getAttendanceChartAPI(year);
      if (requestId === requestIdRef.current) {
        setDataChart(data.items);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.error("Error fetching attendance chart:", error);
      }
    }
  }, [year]);

  useEffect(() => {
    void fetchAttendanceChart();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchAttendanceChart]);

  return { dataChart };
}
