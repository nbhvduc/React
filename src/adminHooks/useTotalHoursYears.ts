import { useCallback, useState, useRef, useEffect } from "react";
import { getTotalHoursYear } from "../adminFetchAPI/getTotalHoursYear";
import type { TotalHoursItems } from "../adminFetchAPI/getTotalHoursYear";


export function useTotalHoursItems(year: number) {
    const [totalHours, setTotalhours] = useState<TotalHoursItems[]>([]);
    const requestIdRef = useRef(0);

    const fetchTotalHours = useCallback(async () => {
        const resquestId = ++requestIdRef.current;
        try {
            const data = await getTotalHoursYear(year);
            if (resquestId === requestIdRef.current) {
                setTotalhours(data.items)
            }
        } catch (error) {
            if (resquestId === requestIdRef.current) {
                console.log(error)
            }
        }
    }, [year])
    useEffect(() => {
        void fetchTotalHours();
        return () => {
            requestIdRef.current += 1
        };
    }, [fetchTotalHours])
    return { totalHours }
}
