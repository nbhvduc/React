import { getEmployed } from "../adminFetchAPI/getEmployed";
import { useState, useCallback, useRef, useEffect } from "react";

interface employed {
    total_employee_active: string;
}

export function useTotalEmployed() {
    const [totalEmployed, setGetTotalEmployed] = useState<employed | null>(null);
    const requestIdRef = useRef(0);

    const fetchEmployed = useCallback((async () => {

        const requestId = requestIdRef.current;

        try {
            const data = await getEmployed();
            if (requestId === requestIdRef.current) {
                setGetTotalEmployed(data);

            }

        } catch (error) {
            if (requestId === requestIdRef.current) {
                console.log(error);
            }
        }
    }), []);
    useEffect(() => {
        void fetchEmployed();
        return () => {
            requestIdRef.current += 1;
        };
    }, [fetchEmployed]);
    return { totalEmployed };
}
