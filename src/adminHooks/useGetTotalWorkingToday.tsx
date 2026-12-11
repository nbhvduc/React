import { useState, useEffect } from "react"
import { useCallback, useRef } from "react"
import { getTotalWorkingTodayAPI } from "../adminFetchAPI/getTotalWorkingToday"

interface TotalWorkingToday {
    total_working_today: number;
    total_not_working_today: number;
}

export function useGetTotalWorkingToday() {
    const [totalWorkingToday, setTotalWorkingToday] = useState<TotalWorkingToday | null>(null);
    const requestIdRef = useRef(0);
    const fetchTotalWorkingToday = useCallback(async () => {
        const requestId = ++requestIdRef.current;
        try {
            const data = await getTotalWorkingTodayAPI();
            if (requestId === requestIdRef.current) {
                setTotalWorkingToday(data);
            }
        } catch (error) {
            if (requestId === requestIdRef.current) {
                console.log(error);
            }
        }
    }, []);
    useEffect(() => {
        void fetchTotalWorkingToday();
        return () => { requestIdRef.current += 1; };
    }, [fetchTotalWorkingToday]);
    return { totalWorkingToday };
}