import { useState, useEffect } from "react";
import { getTotalHoursYear } from "../adminFetchAPI/getTotalHoursYear";
import type { TotalHoursItems } from "../adminFetchAPI/getTotalHoursYear";


export function useTotalHoursItems(year: number) {
    const [totalHours, setTotalhours] = useState<TotalHoursItems[]>([]);

    useEffect(() => {
        let isActive = true;
        const fetchTotalHours = async () => {
            try {
                const data = await getTotalHoursYear(year);
                if (!isActive) return;
                setTotalhours(data.items);
            } catch (error: unknown) {
                if (!isActive) return;
                console.log(error);
            }
        };
        void fetchTotalHours();
        return () => {
            isActive = false;
        };
    }, [year])
    return { totalHours }
}
