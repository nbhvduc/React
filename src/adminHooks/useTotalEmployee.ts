import { useCallback, useState, useRef, useEffect } from "react";
import { getTotalEmployee } from "../adminFetchAPI/getTotalEmployee";


interface totalEmployee {
    total_employee: string;
}

export function useTotalEmloyee() {
    const [totalEmployee, setTotalEmpoyee] = useState<totalEmployee | null>(null);
    const requestIdRef = useRef(0);

    const fetchTotalEmployee = useCallback((async () => {
        const requestId = ++requestIdRef.current;

        try {
            const data = await getTotalEmployee();
            if (requestId === requestIdRef.current) {
                setTotalEmpoyee(data);
            }
        } catch (error) {
            if (requestId === requestIdRef.current) {
                console.log(error);
            }
        }
    }), []);
    useEffect(() => {
        void fetchTotalEmployee();
        return () => {
            requestIdRef.current += 1;
        };
    }, [fetchTotalEmployee]);
    return {
        totalEmployee
    };
}