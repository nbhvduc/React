import { useCallback, useEffect, useRef, useState } from "react";
import { getAttendanceChart } from "../AttendanceChart/AttendanceChartAPI";
import type { AttendanceChartItem } from "../AttendanceChart/AttendanceChartAPI";

export function useAttendanceChartFetch(year: number) {
  const [dataChart, setDataChart] = useState<AttendanceChartItem[]>([]);
  const requestIdRef = useRef(0);

  const fetchAttendanceChart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const data = await getAttendanceChart(year);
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
